import type { PDFDict, PDFObject, PDFRawStream, PDFRef } from "@cantoo/pdf-lib";
import { safeFileName } from "@handyweb/core/files";
import { openPdf, pdfLib } from "../shared/pdflib";

/** The largest PDF file, in bytes. */
export const MAX_FILE_BYTES = 100_000_000;
/** The most images that the tool lists. */
export const MAX_IMAGES = 500;
/** The most decoded picture data that the tool keeps, in bytes. */
export const MAX_DECODED_BYTES = 400_000_000;
/** An image with a side below this many pixels is a small decoration. */
export const SMALL_SIDE = 32;

type Lib = Awaited<ReturnType<typeof pdfLib>>;

/** One image of the PDF. A JPEG keeps its own bytes. Other images are raw pixels. */
export type PdfImage = {
    /** The object number in the file, for a stable name. */
    id: number;
    /** The pages that show the image (counted from 1). */
    pages: number[];
    width: number;
    height: number;
} & (
    | { kind: "jpeg"; data: Uint8Array }
    | {
          kind: "raw";
          /** 1 for gray, 3 for RGB. Eight bits for each channel. */
          channels: 1 | 3;
          pixels: Uint8Array;
          /** 8-bit opacity, one byte for each pixel, when the image has a soft mask. */
          alpha: Uint8Array | null;
      }
);

export interface ExtractResult {
    images: PdfImage[];
    /** Images that the tool cannot read (JPEG 2000, CCITT, CMYK, indexed color, and others). */
    skipped: number;
    /** True when the tool stopped because of a limit. */
    truncated: boolean;
}

const lookup = (lib: Lib, dict: PDFDict, key: string): PDFObject | undefined =>
    dict.context.lookup(dict.get(lib.PDFName.of(key)));

function numberOf(lib: Lib, dict: PDFDict, key: string): number | null {
    const value = lookup(lib, dict, key);
    return value instanceof lib.PDFNumber ? value.asNumber() : null;
}

/** The names of the filters of a stream, in order. */
function filtersOf(lib: Lib, dict: PDFDict): string[] {
    const value = lookup(lib, dict, "Filter");
    if (value instanceof lib.PDFName) return [value.decodeText()];
    if (value instanceof lib.PDFArray) {
        const names: string[] = [];
        for (let index = 0; index < value.size(); index++) {
            const item = value.lookup(index);
            if (item instanceof lib.PDFName) names.push(item.decodeText());
        }
        return names;
    }
    return [];
}

/** The number of color channels of a color space, or null when the tool cannot read it. */
export function channelsOf(lib: Lib, dict: PDFDict): 1 | 3 | null {
    const space = lookup(lib, dict, "ColorSpace");
    if (space instanceof lib.PDFName) {
        const name = space.decodeText();
        if (name === "DeviceRGB" || name === "CalRGB") return 3;
        if (name === "DeviceGray" || name === "CalGray") return 1;
        return null;
    }
    if (space instanceof lib.PDFArray) {
        const first = space.lookup(0);
        const kind = first instanceof lib.PDFName ? first.decodeText() : "";
        if (kind === "CalRGB") return 3;
        if (kind === "CalGray") return 1;
        if (kind === "ICCBased") {
            const profile = space.lookup(1);
            const dictionary = profile instanceof lib.PDFStream ? profile.dict : undefined;
            const count = dictionary ? numberOf(lib, dictionary, "N") : null;
            return count === 3 ? 3 : count === 1 ? 1 : null;
        }
    }
    return null;
}

/** The pages that use each image object, found in the resources of the pages. */
function pagesOf(lib: Lib, document: Awaited<ReturnType<typeof openPdf>>): Map<string, number[]> {
    const found = new Map<string, number[]>();
    for (const [index, page] of document.getPages().entries()) {
        const resources = page.node.Resources();
        const xobjects = resources?.lookup(lib.PDFName.of("XObject"));
        if (!(xobjects instanceof lib.PDFDict)) continue;
        for (const key of xobjects.keys()) {
            const ref = xobjects.get(key);
            if (!(ref instanceof lib.PDFRef)) continue;
            const list = found.get(ref.toString()) ?? [];
            if (!list.includes(index + 1)) list.push(index + 1);
            found.set(ref.toString(), list);
        }
    }
    return found;
}

/** Decodes the data of a stream, or null when a filter is not supported. */
function decode(lib: Lib, stream: PDFRawStream): Uint8Array | null {
    try {
        return lib.decodePDFRawStream(stream).decode();
    } catch {
        return null;
    }
}

/** Reads the 8-bit gray soft mask of an image, or null. */
function readAlpha(lib: Lib, dict: PDFDict, width: number, height: number): Uint8Array | null {
    const mask = lookup(lib, dict, "SMask");
    if (!(mask instanceof lib.PDFRawStream)) return null;
    if (
        numberOf(lib, mask.dict, "Width") !== width ||
        numberOf(lib, mask.dict, "Height") !== height
    )
        return null;
    if (numberOf(lib, mask.dict, "BitsPerComponent") !== 8) return null;
    if (channelsOf(lib, mask.dict) !== 1) return null;
    const filters = filtersOf(lib, mask.dict);
    if (filters.some((name) => name === "DCTDecode" || name === "JPXDecode")) return null;
    const pixels = decode(lib, mask);
    return pixels && pixels.length >= width * height ? pixels.subarray(0, width * height) : null;
}

/**
 * Finds the images of a PDF and reads them. JPEG images keep their bytes. Images
 * with flate, LZW, or run-length data and 8-bit gray or RGB color become raw
 * pixels. Other images are counted as skipped.
 */
export async function extractImages(
    bytes: Uint8Array,
    options: { skipSmall: boolean },
): Promise<ExtractResult> {
    const lib = await pdfLib();
    const document = await openPdf(bytes);
    const pages = pagesOf(lib, document);
    const images: PdfImage[] = [];
    let skipped = 0;
    let truncated = false;
    let decoded = 0;
    for (const [ref, object] of document.context.enumerateIndirectObjects()) {
        if (!(object instanceof lib.PDFRawStream)) continue;
        const dict = object.dict;
        const subtype = lookup(lib, dict, "Subtype");
        if (!(subtype instanceof lib.PDFName) || subtype.decodeText() !== "Image") continue;
        // A mask picture belongs to another image. A stencil mask is not a photo.
        if (lookup(lib, dict, "ImageMask") === lib.PDFBool.True) continue;
        const width = numberOf(lib, dict, "Width");
        const height = numberOf(lib, dict, "Height");
        if (!width || !height) continue;
        if (options.skipSmall && (width < SMALL_SIDE || height < SMALL_SIDE)) continue;
        if (images.length >= MAX_IMAGES || decoded > MAX_DECODED_BYTES) {
            truncated = true;
            break;
        }
        const id = (ref as PDFRef).objectNumber;
        const where = pages.get((ref as PDFRef).toString()) ?? [];
        const filters = filtersOf(lib, dict);
        const channels = channelsOf(lib, dict);
        if (filters.length === 1 && filters[0] === "DCTDecode") {
            // A CMYK JPEG looks wrong in most viewers without the color profile.
            if (channels === null) {
                skipped++;
                continue;
            }
            const data = object.getContents();
            decoded += data.length;
            images.push({ id, pages: where, width, height, kind: "jpeg", data });
            continue;
        }
        if (
            channels === null ||
            numberOf(lib, dict, "BitsPerComponent") !== 8 ||
            filters.some(
                (name) =>
                    name === "DCTDecode" ||
                    name === "JPXDecode" ||
                    name === "CCITTFaxDecode" ||
                    name === "JBIG2Decode",
            )
        ) {
            skipped++;
            continue;
        }
        const pixels = decode(lib, object);
        if (!pixels || pixels.length < width * height * channels) {
            skipped++;
            continue;
        }
        const alpha = readAlpha(lib, dict, width, height);
        decoded += width * height * (channels + (alpha ? 1 : 0));
        images.push({
            id,
            pages: where,
            width,
            height,
            kind: "raw",
            channels,
            pixels: pixels.subarray(0, width * height * channels),
            alpha,
        });
    }
    images.sort((a, b) => (a.pages[0] ?? 1e9) - (b.pages[0] ?? 1e9) || a.id - b.id);
    return { images, skipped, truncated };
}

/** Makes RGBA pixels from a raw image, for a canvas. */
export function toRgba(image: Extract<PdfImage, { kind: "raw" }>): Uint8ClampedArray {
    const count = image.width * image.height;
    const out = new Uint8ClampedArray(count * 4);
    for (let i = 0; i < count; i++) {
        if (image.channels === 3) {
            out[i * 4] = image.pixels[i * 3] ?? 0;
            out[i * 4 + 1] = image.pixels[i * 3 + 1] ?? 0;
            out[i * 4 + 2] = image.pixels[i * 3 + 2] ?? 0;
        } else {
            const gray = image.pixels[i] ?? 0;
            out[i * 4] = gray;
            out[i * 4 + 1] = gray;
            out[i * 4 + 2] = gray;
        }
        out[i * 4 + 3] = image.alpha ? (image.alpha[i] ?? 255) : 255;
    }
    return out;
}

/** The file name of one image: the page, the object number, and the extension. */
export function imageName(image: PdfImage, index: number): string {
    const page = image.pages[0] !== undefined ? `page-${image.pages[0]}-` : "";
    const extension = image.kind === "jpeg" ? "jpg" : "png";
    return `${page}image-${String(index + 1).padStart(3, "0")}.${extension}`;
}

/** The name of the ZIP file. */
export function zipName(source: string): string {
    const base = source.replace(/\.pdf$/i, "") || "document";
    return safeFileName(`${base}-images.zip`);
}

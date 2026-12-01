import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { openPdf, pdfLib } from "../shared/pdflib";

/** The largest PDF file, in bytes. */
export const MAX_FILE_BYTES = 100_000_000;
/** The largest number that a page can show. */
export const MAX_NUMBER = 99_999;
/** The space between the label and the page edge, in PDF points. */
export const MARGIN = 28;

export type Vertical = "top" | "bottom";
/** PDF pages are fixed, so the sides are physical (left, right), not logical. */
export type Horizontal = "left" | "center" | "right";
export type Format = "number" | "dashed" | "of-total" | "words";
export type Digits = "latin" | "persian";

export interface NumberingOptions {
    vertical: Vertical;
    horizontal: Horizontal;
    format: Format;
    digits: Digits;
    /** The number that the first numbered page shows. */
    startNumber: number;
    /** The first page to number, counted from 1. Earlier pages stay clean. */
    firstPage: number;
    /** The text size, in PDF points. */
    size: number;
    /** The words of the "words" format, for example "Page" and "of". */
    words: { page: string; of: string };
}

/** A made picture of one label, as a PNG. */
export interface LabelImage {
    png: Uint8Array;
    width: number;
    height: number;
}

/** Makes a picture of the text. The browser shapes the text, so Persian is right. */
export type RenderLabel = (text: string, size: number) => Promise<LabelImage>;

const PERSIAN_ZERO = 0x06f0;

/** Replaces the digits 0 to 9 with the Persian digits. */
export function toPersianDigits(text: string): string {
    return text.replace(/[0-9]/g, (digit) => String.fromCodePoint(PERSIAN_ZERO + Number(digit)));
}

/** The last number that a page shows. */
export function lastNumber(options: NumberingOptions, pages: number): number {
    return options.startNumber + pages - options.firstPage;
}

/**
 * The label of one page, or null when the page stays clean. `index` counts
 * from 0.
 */
export function labelText(options: NumberingOptions, index: number, pages: number): string | null {
    if (index + 1 < options.firstPage) return null;
    const value = options.startNumber + index + 1 - options.firstPage;
    const total = lastNumber(options, pages);
    let text: string;
    switch (options.format) {
        case "number":
            text = `${value}`;
            break;
        case "dashed":
            text = `- ${value} -`;
            break;
        case "of-total":
            text = `${value} / ${total}`;
            break;
        case "words":
            text = `${options.words.page} ${value} ${options.words.of} ${total}`;
            break;
    }
    return options.digits === "persian" ? toPersianDigits(text) : text;
}

/** True when the standard Helvetica font can draw the text (printable ASCII). */
export function isPlainText(text: string): boolean {
    return /^[\x20-\x7e]*$/.test(text);
}

/** Checks the options against the page count. Throws a ToolFailure. */
export function checkOptions(options: NumberingOptions, pages: number): void {
    const bad = (fa: string, en: string) => new ToolFailure("invalid-input", { fa, en });
    if (!Number.isInteger(options.firstPage) || options.firstPage < 1 || options.firstPage > pages)
        throw bad(
            `شمارهٔ برگهٔ آغاز باید بین ۱ و ${pages} باشد.`,
            `The first page must be a number from 1 to ${pages}.`,
        );
    if (
        !Number.isInteger(options.startNumber) ||
        options.startNumber < 0 ||
        lastNumber(options, pages) > MAX_NUMBER
    )
        throw bad(
            `شمارهٔ آغاز باید عددی درست باشد و آخرین شماره از ${MAX_NUMBER} بیشتر نشود.`,
            `The start number must be a whole number, and the last number must not pass ${MAX_NUMBER}.`,
        );
}

/** A label position on a page: the lower-left corner and the turn, in PDF points. */
export interface Placement {
    x: number;
    y: number;
    /** Degrees, counterclockwise, around the point (x, y). */
    rotate: number;
}

/**
 * Where the label goes on one page. `rotation` is the /Rotate value of the
 * page. The label is placed on the page as people see it, then mapped back to
 * the page space of the file and turned, so it reads upright on every page.
 */
export function placeLabel(
    pageWidth: number,
    pageHeight: number,
    rotation: number,
    labelWidth: number,
    labelHeight: number,
    vertical: Vertical,
    horizontal: Horizontal,
): Placement {
    const turn = ((rotation % 360) + 360) % 360;
    const quarter = turn === 90 || turn === 270;
    const shownWidth = quarter ? pageHeight : pageWidth;
    const shownHeight = quarter ? pageWidth : pageHeight;
    const u =
        horizontal === "left"
            ? MARGIN
            : horizontal === "right"
              ? shownWidth - MARGIN - labelWidth
              : (shownWidth - labelWidth) / 2;
    const v = vertical === "bottom" ? MARGIN : shownHeight - MARGIN - labelHeight;
    // Map the lower-left corner of the label from the shown page to the file page.
    switch (turn) {
        case 90:
            return { x: pageWidth - v, y: u, rotate: 90 };
        case 180:
            return { x: pageWidth - u, y: pageHeight - v, rotate: 180 };
        case 270:
            return { x: v, y: pageHeight - u, rotate: 270 };
        default:
            return { x: u, y: v, rotate: 0 };
    }
}

/**
 * Writes a page number on the pages of the PDF. A label of printable ASCII is
 * real text in the standard Helvetica font. Any other label (Persian digits or
 * words) is a picture made by `render`.
 */
export async function addPageNumbers(
    bytes: Uint8Array,
    options: NumberingOptions,
    render: RenderLabel,
    onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array> {
    const lib = await pdfLib();
    const document = await openPdf(bytes);
    const pages = document.getPages();
    checkOptions(options, pages.length);
    const font = await document.embedFont(lib.StandardFonts.Helvetica);
    const color = lib.rgb(0.1, 0.1, 0.1);
    for (const [index, page] of pages.entries()) {
        const text = labelText(options, index, pages.length);
        if (text !== null) {
            const rotation = page.getRotation().angle;
            const { width, height } = page.getSize();
            if (isPlainText(text)) {
                const labelWidth = font.widthOfTextAtSize(text, options.size);
                const place = placeLabel(
                    width,
                    height,
                    rotation,
                    labelWidth,
                    options.size,
                    options.vertical,
                    options.horizontal,
                );
                page.drawText(text, {
                    x: place.x,
                    y: place.y,
                    size: options.size,
                    font,
                    color,
                    rotate: lib.degrees(place.rotate),
                });
            } else {
                const image = await render(text, options.size);
                const embedded = await document.embedPng(image.png);
                const place = placeLabel(
                    width,
                    height,
                    rotation,
                    image.width,
                    image.height,
                    options.vertical,
                    options.horizontal,
                );
                page.drawImage(embedded, {
                    x: place.x,
                    y: place.y,
                    width: image.width,
                    height: image.height,
                    rotate: lib.degrees(place.rotate),
                });
            }
        }
        onProgress?.(index + 1, pages.length);
    }
    return document.save();
}

/** The name of the output file. */
export function numberedName(source: string): string {
    const base = source.replace(/\.pdf$/i, "") || "document";
    return safeFileName(`${base}-numbered.pdf`);
}

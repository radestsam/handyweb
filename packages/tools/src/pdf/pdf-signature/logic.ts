import { safeFileName, sniffBytes } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { openPdf } from "../shared/pdflib";
import { shownSize, toFile } from "../shared/page-space";

/** The largest PDF file, in bytes. */
export const MAX_FILE_BYTES = 100_000_000;
/** The largest signature image, in bytes. */
export const MAX_IMAGE_BYTES = 5_000_000;
/** The width of a signature, as a share of the page width. */
export const MIN_WIDTH = 0.08;
export const MAX_WIDTH = 0.6;

export type PagesMode = "current" | "first" | "last" | "all";

/** A signature picture: PNG (with a clear background) or JPEG. */
export interface SignatureImage {
    data: Uint8Array;
    kind: "png" | "jpeg";
}

/**
 * Where the signature goes, as shares of the page as people see it: the center
 * is a point from the top-left corner (0 to 1), and the width is a share of the
 * page width. Shares work on pages of different sizes.
 */
export interface Placement {
    cx: number;
    cy: number;
    width: number;
}

/** The pages (counted from 1) that get the signature. */
export function targetPages(mode: PagesMode, current: number, total: number): number[] {
    switch (mode) {
        case "current":
            return [current];
        case "first":
            return [1];
        case "last":
            return [total];
        case "all":
            return Array.from({ length: total }, (_, index) => index + 1);
    }
}

/** Reads the type of a signature picture from its first bytes. Throws a ToolFailure. */
export function checkImage(data: Uint8Array): SignatureImage {
    if (data.length > MAX_IMAGE_BYTES)
        throw new ToolFailure("too-large", {
            fa: "تصویر امضا از اندازهٔ مجاز (۵ مگابایت) بزرگ‌تر است.",
            en: "The signature picture is larger than the limit (5 MB).",
        });
    const kind = sniffBytes(data.subarray(0, 16));
    if (kind !== "png" && kind !== "jpeg")
        throw new ToolFailure("invalid-input", {
            fa: "تصویر امضا باید PNG یا JPEG باشد.",
            en: "The signature picture must be a PNG or a JPEG.",
        });
    return { data, kind };
}

/** Keeps a share inside a range. */
function clamp(value: number, low: number, high: number): number {
    return Math.min(Math.max(value, low), high);
}

/**
 * Puts the signature picture on the pages. This is a picture on the page, not
 * a cryptographic digital signature: nothing proves who put it there.
 */
export async function addSignature(
    bytes: Uint8Array,
    image: SignatureImage,
    placement: Placement,
    pages: number[],
): Promise<Uint8Array> {
    const document = await openPdf(bytes);
    const total = document.getPageCount();
    if (
        pages.length === 0 ||
        pages.some((page) => !Number.isInteger(page) || page < 1 || page > total)
    )
        throw new ToolFailure("invalid-input", {
            fa: "برگهٔ انتخاب‌شده در فایل نیست.",
            en: "The chosen page is not in the file.",
        });
    let embedded;
    try {
        embedded =
            image.kind === "png"
                ? await document.embedPng(image.data)
                : await document.embedJpg(image.data);
    } catch {
        throw new ToolFailure("invalid-input", {
            fa: "این تصویر امضا خوانده نشد.",
            en: "This signature picture could not be read.",
        });
    }
    const lib = await import("@cantoo/pdf-lib");
    const ratio = embedded.height / embedded.width;
    for (const number of pages) {
        const page = document.getPage(number - 1);
        const rotation = page.getRotation().angle;
        const { width: pageWidth, height: pageHeight } = page.getSize();
        const shown = shownSize(pageWidth, pageHeight, rotation);
        let width = clamp(placement.width, MIN_WIDTH, MAX_WIDTH) * shown.width;
        let height = width * ratio;
        // A tall picture must still fit on a short page.
        if (height > shown.height) {
            height = shown.height;
            width = height / ratio;
        }
        const left = clamp(placement.cx * shown.width - width / 2, 0, shown.width - width);
        const top = clamp(placement.cy * shown.height - height / 2, 0, shown.height - height);
        const [x, y] = toFile(left, shown.height - top - height, pageWidth, pageHeight, rotation);
        page.drawImage(embedded, { x, y, width, height, rotate: lib.degrees(rotation) });
    }
    return document.save();
}

/** The name of the output file. */
export function signedName(source: string): string {
    const base = source.replace(/\.pdf$/i, "") || "document";
    return safeFileName(`${base}-signed.pdf`);
}

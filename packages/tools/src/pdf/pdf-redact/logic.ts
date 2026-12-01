import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { openPdf, pdfLib, removeUnused } from "../shared/pdflib";

/** The largest PDF file, in bytes. */
export const MAX_FILE_BYTES = 100_000_000;
/** The most boxes in one file. */
export const MAX_REDACTIONS = 500;
/** The resolution of a redacted page, in dots per inch. */
export const REDACT_DPI = 150;

/**
 * One area to remove, in points on the page as people see it: the origin is
 * the top-left corner, and y grows downward. The page rotation is applied.
 */
export interface Redaction {
    /** The page, counted from 1. */
    page: number;
    x: number;
    y: number;
    width: number;
    height: number;
}

/** A page picture with the boxes burned in, as a PNG. */
export interface PageImage {
    png: Uint8Array;
}

/**
 * Draws one page with the boxes burned in. The picture covers the page as
 * people see it. `boxes` are the redactions of this page.
 */
export type RenderRedacted = (pageNumber: number, boxes: Redaction[]) => Promise<PageImage>;

/** The keys of the catalog that can hold a copy of the removed text. */
const CATALOG_KEYS = [
    "Metadata",
    "Outlines",
    "Names",
    "Dests",
    "StructTreeRoot",
    "MarkInfo",
    "PageLabels",
    "OpenAction",
    "AA",
    "Threads",
    "AcroForm",
    "OCProperties",
    "PieceInfo",
    "Perms",
    "Legal",
    "Collection",
    "Extensions",
] as const;

/** Checks the boxes. Throws a ToolFailure. */
export function checkRedactions(redactions: Redaction[], pages: number): void {
    if (redactions.length === 0)
        throw new ToolFailure("invalid-input", {
            fa: "نخست جایی را روی برگه نشانه بگذارید.",
            en: "Mark an area on a page first.",
        });
    if (redactions.length > MAX_REDACTIONS)
        throw new ToolFailure("too-large", {
            fa: `بیش از ${MAX_REDACTIONS} کادر نمی‌شود گذاشت.`,
            en: `A file can have at most ${MAX_REDACTIONS} boxes.`,
        });
    for (const box of redactions) {
        if (!Number.isInteger(box.page) || box.page < 1 || box.page > pages)
            throw new ToolFailure("invalid-input", {
                fa: "کادری به برگه‌ای بیرون از فایل اشاره می‌کند.",
                en: "A box points to a page that is not in the file.",
            });
    }
}

/**
 * Removes the marked areas. Every page with a box is drawn by `render` and
 * replaced by that picture, so nothing under a box stays in the file: no text,
 * no shape, no image, no annotation. Pages without a box stay as they are.
 * The file also loses the document parts that can hold a copy of the text
 * (metadata, bookmarks, forms, the structure tree), and every object that the
 * new file does not use.
 */
export async function redactPdf(
    bytes: Uint8Array,
    redactions: Redaction[],
    render: RenderRedacted,
    onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array> {
    const lib = await pdfLib();
    const document = await openPdf(bytes);
    const count = document.getPageCount();
    checkRedactions(redactions, count);
    const marked = [...new Set(redactions.map((box) => box.page))].sort((a, b) => a - b);
    // The interactive form can hold the removed text, and its widgets sit on
    // the pages. Draw the fields into the pages first, then drop the form.
    try {
        document.getForm().flatten();
    } catch {
        // A file without a usable form needs no flattening.
    }
    const sizes = new Map<number, [number, number]>();
    for (const number of marked) {
        const page = document.getPage(number - 1);
        const { width, height } = page.getSize();
        const turned = page.getRotation().angle % 180 === 90;
        sizes.set(number, turned ? [height, width] : [width, height]);
    }
    let done = 0;
    for (const number of marked) {
        const boxes = redactions.filter((box) => box.page === number);
        const picture = await render(number, boxes);
        const [width, height] = sizes.get(number) as [number, number];
        const image = await document.embedPng(picture.png);
        document.removePage(number - 1);
        const page = document.insertPage(number - 1, [width, height]);
        page.drawImage(image, { x: 0, y: 0, width, height });
        onProgress?.(++done, marked.length);
    }
    for (const key of CATALOG_KEYS) document.catalog.delete(lib.PDFName.of(key));
    delete document.context.trailerInfo.Info;
    removeUnused(lib, document);
    return document.save();
}

/** The name of the output file. */
export function redactedName(source: string): string {
    const base = source.replace(/\.pdf$/i, "") || "document";
    return safeFileName(`${base}-redacted.pdf`);
}

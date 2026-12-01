import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { shownSize, toFile } from "../shared/page-space";
import { openPdf } from "../shared/pdflib";

/** The largest PDF file, in bytes. */
export const MAX_FILE_BYTES = 100_000_000;
/** The share of a side that a crop must leave. */
export const MIN_KEEP = 0.05;

export type PagesMode = "current" | "all";

/** How much to cut from each side, as a share (0 to 1) of the page as people see it. */
export interface Margins {
    top: number;
    right: number;
    bottom: number;
    left: number;
}

/** The pages (counted from 1) that get the crop. */
export function targetPages(mode: PagesMode, current: number, total: number): number[] {
    return mode === "current" ? [current] : Array.from({ length: total }, (_, index) => index + 1);
}

/** Checks the margins. Throws a ToolFailure. */
export function checkMargins(margins: Margins): void {
    const values = [margins.top, margins.right, margins.bottom, margins.left];
    const bad = (fa: string, en: string) => new ToolFailure("invalid-input", { fa, en });
    if (values.some((value) => !Number.isFinite(value) || value < 0 || value > 1))
        throw bad(
            "هر حاشیه باید بین ۰ و ۱۰۰ درصد باشد.",
            "Each margin must be from 0 to 100 percent.",
        );
    if (values.every((value) => value === 0))
        throw bad(
            "دست‌کم یک حاشیه را بزرگ‌تر از صفر بگذارید.",
            "Set at least one margin above zero.",
        );
    if (margins.left + margins.right > 1 - MIN_KEEP || margins.top + margins.bottom > 1 - MIN_KEEP)
        throw bad(
            "حاشیه‌ها باید دست‌کم ۵ درصد از برگه را باقی بگذارند.",
            "The margins must leave at least 5 percent of the page.",
        );
}

/**
 * Sets the crop box of the pages. The crop box is the part of the page that a
 * viewer shows and prints. The content outside it stays in the file. The
 * margins follow the page as people see it, so they work on turned pages.
 */
export async function cropPdf(
    bytes: Uint8Array,
    margins: Margins,
    pages: number[],
): Promise<Uint8Array> {
    checkMargins(margins);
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
    for (const number of pages) {
        const page = document.getPage(number - 1);
        const rotation = page.getRotation().angle;
        // A page that was cropped before keeps its crop box as the base.
        const base = page.getCropBox();
        const shown = shownSize(base.width, base.height, rotation);
        const lowerLeft = toFile(
            margins.left * shown.width,
            margins.bottom * shown.height,
            base.width,
            base.height,
            rotation,
        );
        const upperRight = toFile(
            (1 - margins.right) * shown.width,
            (1 - margins.top) * shown.height,
            base.width,
            base.height,
            rotation,
        );
        const x = Math.min(lowerLeft[0], upperRight[0]);
        const y = Math.min(lowerLeft[1], upperRight[1]);
        const width = Math.abs(upperRight[0] - lowerLeft[0]);
        const height = Math.abs(upperRight[1] - lowerLeft[1]);
        page.setCropBox(base.x + x, base.y + y, width, height);
    }
    return document.save();
}

/** The name of the output file. */
export function croppedName(source: string): string {
    const base = source.replace(/\.pdf$/i, "") || "document";
    return safeFileName(`${base}-cropped.pdf`);
}

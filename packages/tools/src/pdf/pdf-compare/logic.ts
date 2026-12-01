import { diffLines } from "diff";

/** The largest PDF file, in bytes. */
export const MAX_FILE_BYTES = 100_000_000;
/** The most pages that the tool compares. */
export const MAX_PAGES = 200;
/** The most characters of one page that the tool compares. */
export const MAX_PAGE_TEXT = 100_000;
/** The most changed parts that the tool keeps for one page. */
export const MAX_PARTS = 200;
/** The width of a page picture in the pixel comparison, in pixels. */
export const COMPARE_WIDTH = 600;

export type PageStatus = "same" | "changed" | "only-a" | "only-b";

/** A removed or added piece of text on one page. */
export interface TextPart {
    kind: "removed" | "added";
    text: string;
}

export interface PageDiff {
    /** The page number, counted from 1. */
    page: number;
    status: PageStatus;
    parts: TextPart[];
    /** True when the page has more changed parts than the tool keeps. */
    truncated: boolean;
}

/** Makes the text of a page comparable: trims each line and drops empty lines. */
export function normalizePageText(text: string): string {
    return text
        .slice(0, MAX_PAGE_TEXT)
        .split(/\r?\n/)
        .map((line) => line.replace(/\s+/g, " ").trim())
        .filter((line) => line !== "")
        .join("\n");
}

/** Compares the text of two PDFs page by page. A page that only one file has is marked. */
export function comparePages(a: string[], b: string[]): PageDiff[] {
    const count = Math.max(a.length, b.length);
    const result: PageDiff[] = [];
    for (let index = 0; index < count; index++) {
        const page = index + 1;
        const left = a[index];
        const right = b[index];
        if (left === undefined || right === undefined) {
            const only = left ?? right ?? "";
            const kind = left === undefined ? "added" : "removed";
            const text = normalizePageText(only);
            result.push({
                page,
                status: left === undefined ? "only-b" : "only-a",
                parts: text === "" ? [] : [{ kind, text }],
                truncated: false,
            });
            continue;
        }
        const before = normalizePageText(left);
        const after = normalizePageText(right);
        if (before === after) {
            result.push({ page, status: "same", parts: [], truncated: false });
            continue;
        }
        const parts: TextPart[] = [];
        let truncated = false;
        for (const change of diffLines(before, after)) {
            if (!change.added && !change.removed) continue;
            if (parts.length >= MAX_PARTS) {
                truncated = true;
                break;
            }
            parts.push({
                kind: change.added ? "added" : "removed",
                text: change.value.replace(/\n$/, ""),
            });
        }
        result.push({ page, status: "changed", parts, truncated });
    }
    return result;
}

export interface PixelDiff {
    /** The number of pixels that differ. */
    different: number;
    total: number;
    /** An RGBA picture: the first file in pale gray, the differences in red. */
    image: Uint8ClampedArray;
}

/**
 * Compares two RGBA pictures of the same size. A pixel differs when the sum of
 * its channel differences is above `tolerance`, so small anti-aliasing
 * changes do not count.
 */
export function diffPixels(a: Uint8ClampedArray, b: Uint8ClampedArray, tolerance = 48): PixelDiff {
    const total = Math.min(a.length, b.length) / 4;
    const image = new Uint8ClampedArray(total * 4);
    let different = 0;
    for (let i = 0; i < total; i++) {
        const at = i * 4;
        const delta =
            Math.abs((a[at] ?? 0) - (b[at] ?? 0)) +
            Math.abs((a[at + 1] ?? 0) - (b[at + 1] ?? 0)) +
            Math.abs((a[at + 2] ?? 0) - (b[at + 2] ?? 0));
        if (delta > tolerance) {
            different++;
            image[at] = 220;
            image[at + 1] = 38;
            image[at + 2] = 38;
        } else {
            // Fade the first file toward white, so the red stands out.
            const gray = Math.round(
                0.3 * (a[at] ?? 255) + 0.59 * (a[at + 1] ?? 255) + 0.11 * (a[at + 2] ?? 255),
            );
            const faded = 255 - Math.round((255 - gray) * 0.4);
            image[at] = faded;
            image[at + 1] = faded;
            image[at + 2] = faded;
        }
        image[at + 3] = 255;
    }
    return { different, total, image };
}

/** The share of different pixels, as a number from 0 to 100 with one decimal. */
export function percentDifferent(diff: Pick<PixelDiff, "different" | "total">): number {
    if (diff.total === 0) return 0;
    return Math.round((diff.different / diff.total) * 1000) / 10;
}

/** The totals of a comparison. */
export function summarize(pages: PageDiff[]): {
    same: number;
    changed: number;
    onlyA: number;
    onlyB: number;
} {
    return {
        same: pages.filter((page) => page.status === "same").length,
        changed: pages.filter((page) => page.status === "changed").length,
        onlyA: pages.filter((page) => page.status === "only-a").length,
        onlyB: pages.filter((page) => page.status === "only-b").length,
    };
}

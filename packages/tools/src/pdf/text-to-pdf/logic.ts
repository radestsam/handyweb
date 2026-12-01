import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { pdfLib } from "../shared/pdflib";

/** The most characters of text. */
export const MAX_CHARS = 200_000;
/** The most pages in the output. */
export const MAX_PAGES = 200;
/** The largest text file, in bytes. */
export const MAX_FILE_BYTES = 2_000_000;
/** Canvas pixels for each PDF point. */
export const PIXELS_PER_POINT = 2;

export type PageSize = "a4" | "letter";
export type FontSize = "small" | "medium" | "large";

const SIZES: Record<PageSize, [number, number]> = {
    a4: [595.28, 841.89],
    letter: [612, 792],
};
const FONT_POINTS: Record<FontSize, number> = { small: 10, medium: 12, large: 14 };
const MARGIN = 56;
const LINE_HEIGHT = 1.7;

export interface PageSetup {
    width: number;
    height: number;
    margin: number;
    fontPoints: number;
    lineHeight: number;
    linesPerPage: number;
    /** The width of the text area, in PDF points. */
    textWidth: number;
}

/** The measures of a page, in PDF points. */
export function pageSetup(size: PageSize, font: FontSize): PageSetup {
    const [width, height] = SIZES[size];
    const fontPoints = FONT_POINTS[font];
    const lineHeight = fontPoints * LINE_HEIGHT;
    return {
        width,
        height,
        margin: MARGIN,
        fontPoints,
        lineHeight,
        linesPerPage: Math.floor((height - 2 * MARGIN) / lineHeight),
        textWidth: width - 2 * MARGIN,
    };
}

export interface Line {
    text: string;
    /** True when the paragraph runs right to left (Persian, Arabic, Hebrew). */
    rtl: boolean;
}

/** True when the first letter with a direction is right-to-left. */
export function isRtl(text: string): boolean {
    const match = /[\p{Script=Arabic}\p{Script=Hebrew}]|[A-Za-z\p{Script=Latin}]/u.exec(text);
    return match !== null && /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(match[0]);
}

/**
 * Breaks one paragraph into lines that fit `maxWidth`. `measure` gives the
 * width of a text. A word that is wider than a line is cut by characters.
 */
export function wrapParagraph(
    text: string,
    maxWidth: number,
    measure: (text: string) => number,
): string[] {
    const words = text.split(/ +/).filter((word) => word !== "");
    const lines: string[] = [];
    let current = "";
    const push = () => {
        if (current !== "") lines.push(current);
        current = "";
    };
    for (const word of words) {
        const joined = current === "" ? word : `${current} ${word}`;
        if (measure(joined) <= maxWidth) {
            current = joined;
            continue;
        }
        push();
        if (measure(word) <= maxWidth) {
            current = word;
            continue;
        }
        // Cut a long word, by whole characters.
        for (const char of word) {
            if (current !== "" && measure(current + char) > maxWidth) push();
            current += char;
        }
    }
    push();
    return lines;
}

/** Lays out the text: every paragraph is wrapped, and an empty line stays empty. */
export function layoutText(
    text: string,
    maxWidth: number,
    measure: (text: string) => number,
): Line[] {
    const result: Line[] = [];
    for (const raw of text.replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n")) {
        const paragraph = raw.replace(/\s+$/, "");
        if (paragraph.trim() === "") {
            result.push({ text: "", rtl: false });
            continue;
        }
        const rtl = isRtl(paragraph);
        for (const line of wrapParagraph(paragraph, maxWidth, measure))
            result.push({ text: line, rtl });
    }
    return result;
}

/** Splits the lines into pages. A text with no lines still has one page. */
export function paginate(lines: Line[], perPage: number): Line[][] {
    const pages: Line[][] = [];
    for (let index = 0; index < lines.length; index += perPage)
        pages.push(lines.slice(index, index + perPage));
    return pages.length === 0 ? [[]] : pages;
}

/** Checks the text. Throws a ToolFailure. */
export function checkText(text: string): void {
    if (text.trim() === "")
        throw new ToolFailure("invalid-input", {
            fa: "متنی بنویسید یا یک فایل متنی بدهید.",
            en: "Write some text or give a text file.",
        });
    if (text.length > MAX_CHARS)
        throw new ToolFailure("too-large", {
            fa: `متن از ${MAX_CHARS} نویسه بلندتر است.`,
            en: `The text is longer than ${MAX_CHARS} characters.`,
        });
}

/** Checks the page count. Throws a ToolFailure. */
export function checkPages(count: number): void {
    if (count > MAX_PAGES)
        throw new ToolFailure("too-large", {
            fa: `متن بیش از ${MAX_PAGES} برگه می‌شود. آن را کوتاه کنید یا اندازهٔ قلم را کوچک کنید.`,
            en: `The text needs more than ${MAX_PAGES} pages. Shorten it or use a smaller font.`,
        });
}

/** Builds the PDF from one PNG picture for each page. */
export async function buildPdf(pages: Uint8Array[], setup: PageSetup): Promise<Uint8Array> {
    const lib = await pdfLib();
    const document = await lib.PDFDocument.create({ updateMetadata: false });
    for (const png of pages) {
        const image = await document.embedPng(png);
        const page = document.addPage([setup.width, setup.height]);
        page.drawImage(image, { x: 0, y: 0, width: setup.width, height: setup.height });
    }
    return document.save();
}

/** The name of the output file. */
export function pdfName(source: string | null): string {
    const base = (source ?? "").replace(/\.[^.]*$/, "") || "text";
    return safeFileName(`${base}.pdf`);
}

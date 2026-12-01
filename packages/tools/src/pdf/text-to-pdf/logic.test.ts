import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import {
    buildPdf,
    checkPages,
    checkText,
    isRtl,
    layoutText,
    MAX_CHARS,
    MAX_PAGES,
    paginate,
    pageSetup,
    pdfName,
    wrapParagraph,
} from "./logic";

/** Every character is 10 units wide. */
const measure = (text: string) => text.length * 10;

/** A PNG of 4 x 2 pixels. */
const PNG = Uint8Array.from(
    atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAH0lEQVR4nA3IsQEAAAiDMGof93NlyBJgLxpVEEOj6gG+gAwJKx3JVgAAAABJRU5ErkJggg==",
    ),
    (char) => char.charCodeAt(0),
);

describe("text to pdf", () => {
    it("sets up the page", () => {
        const a4 = pageSetup("a4", "medium");
        expect(a4.width).toBeCloseTo(595.28);
        expect(a4.textWidth).toBeCloseTo(483.28);
        expect(a4.linesPerPage).toBe(Math.floor((841.89 - 112) / (12 * 1.7)));
        expect(pageSetup("letter", "large").height).toBe(792);
        expect(pageSetup("a4", "small").linesPerPage).toBeGreaterThan(a4.linesPerPage);
    });

    it("wraps words at the width", () => {
        expect(wrapParagraph("aaa bbb ccc", 70, measure)).toEqual(["aaa bbb", "ccc"]);
        expect(wrapParagraph("one", 100, measure)).toEqual(["one"]);
        expect(wrapParagraph("", 100, measure)).toEqual([]);
        expect(wrapParagraph("a    b", 100, measure)).toEqual(["a b"]);
    });

    it("cuts a word that is wider than a line", () => {
        expect(wrapParagraph("abcdefghij", 40, measure)).toEqual(["abcd", "efgh", "ij"]);
        expect(wrapParagraph("xx abcdefg", 40, measure)).toEqual(["xx", "abcd", "efg"]);
    });

    it("finds the direction of a paragraph", () => {
        expect(isRtl("سلام دنیا")).toBe(true);
        expect(isRtl("Hello سلام")).toBe(false);
        expect(isRtl("۱۲۳ سلام")).toBe(true);
        expect(isRtl("123")).toBe(false);
    });

    it("lays out paragraphs and keeps empty lines", () => {
        const lines = layoutText("aaa bbb\r\n\r\nسلام\tx  ", 40, measure);
        expect(lines.map((line) => line.text)).toEqual(["aaa", "bbb", "", "سلام", "x"]);
        expect(lines.map((line) => line.rtl)).toEqual([false, false, false, true, true]);
    });

    it("splits the lines into pages", () => {
        const lines = Array.from({ length: 5 }, (_, i) => ({ text: String(i), rtl: false }));
        expect(paginate(lines, 2).map((page) => page.length)).toEqual([2, 2, 1]);
        expect(paginate([], 2)).toEqual([[]]);
    });

    it("checks the text and the page count", () => {
        expect(() => checkText("   ")).toThrow();
        expect(() => checkText("a".repeat(MAX_CHARS + 1))).toThrow();
        expect(() => checkText("a")).not.toThrow();
        expect(() => checkPages(MAX_PAGES + 1)).toThrow();
        expect(() => checkPages(MAX_PAGES)).not.toThrow();
    });

    it("builds a PDF with one picture for each page", async () => {
        const setup = pageSetup("letter", "medium");
        const output = await buildPdf([PNG, PNG], setup);
        const document = await PDFDocument.load(output);
        expect(document.getPageCount()).toBe(2);
        expect(document.getPage(0).getSize()).toEqual({ width: 612, height: 792 });
    });

    it("names the output file", () => {
        expect(pdfName("notes.txt")).toBe("notes.pdf");
        expect(pdfName(null)).toBe("text.pdf");
        expect(pdfName("")).toBe("text.pdf");
    });
});

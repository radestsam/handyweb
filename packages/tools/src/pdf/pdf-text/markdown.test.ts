import { describe, expect, it } from "vitest";
import {
    bodyHeight,
    escapeMarkdown,
    joinMarkdown,
    markdownName,
    pageLines,
    pageMarkdown,
    type RichLine,
    type RichPiece,
} from "./markdown";

const line = (text: string, height = 12): RichLine => ({ text, height });

describe("pdf text markdown", () => {
    it("joins the items of a page into lines with the biggest height", () => {
        const items: RichPiece[] = [
            { str: "Big ", hasEOL: false, height: 20 },
            { str: "title  ", hasEOL: true, height: 20 },
            { str: "", hasEOL: true, height: 0 },
            { str: "body", hasEOL: false, height: 12 },
            { str: " text", hasEOL: false, height: 12 },
        ];
        expect(pageLines(items)).toEqual([
            { text: "Big title", height: 20 },
            { text: "", height: 0 },
            { text: "body text", height: 12 },
        ]);
    });

    it("finds the body height by letters", () => {
        expect(bodyHeight([[line("a very long body line of text", 12), line("Title", 24)]])).toBe(
            12,
        );
        expect(bodyHeight([[line("", 12)]])).toBe(0);
    });

    it("makes headings from bigger lines", () => {
        const text = pageMarkdown(
            [
                line("Main title", 24),
                line("Section", 17),
                line("Small part", 14),
                line("Body text.", 12),
            ],
            12,
        );
        expect(text).toBe("# Main title\n\n## Section\n\n### Small part\n\nBody text.");
    });

    it("makes lists, and joins items of one list", () => {
        const text = pageMarkdown(
            [line("• one"), line("• two"), line(""), line("1. first"), line("2) second")],
            12,
        );
        expect(text).toBe("- one\n- two\n\n1. first\n2. second");
    });

    it("joins lines that do not end a sentence", () => {
        const text = pageMarkdown(
            [line("This sentence goes on"), line("to the next line."), line("A new one.")],
            12,
        );
        expect(text).toBe("This sentence goes on to the next line.\n\nA new one.");
    });

    it("keeps Persian lines and the Persian question mark", () => {
        const text = pageMarkdown([line("آیا این درست است؟"), line("بله."), line("۱. نخست")], 12);
        expect(text).toBe("آیا این درست است؟\n\nبله.\n\n۱. نخست");
    });

    it("escapes marks that would change the text", () => {
        expect(escapeMarkdown("a_b *c* `d`")).toBe("a\\_b \\*c\\* \\`d\\`");
        expect(escapeMarkdown("# not a heading")).toBe("\\# not a heading");
    });

    it("does not make a heading from a long line", () => {
        const long = "x".repeat(130);
        expect(pageMarkdown([line(long, 24)], 12)).toBe(long);
    });

    it("joins the pages", () => {
        const label = (page: number) => `Page ${page}`;
        expect(joinMarkdown(["a", "", "c"], false, label)).toBe("a\n\nc");
        expect(joinMarkdown(["a", "b"], true, label)).toBe(
            "---\n\n*Page 1*\n\na\n\n---\n\n*Page 2*\n\nb",
        );
    });

    it("names the output file", () => {
        expect(markdownName("book.PDF")).toBe("book.md");
        expect(markdownName("")).toBe("document.md");
    });
});

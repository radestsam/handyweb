// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { docxToMarkdown, markdownName, unpackedSize } from "./logic";
import { makeDocx, PICTURE_BODY } from "./test-docx";

describe("docx to markdown", () => {
    it("converts headings, text styles, links, lists, tables, and Persian text", async () => {
        const { markdown, warnings } = await docxToMarkdown(makeDocx(), "skip");
        expect(markdown).toContain("# Quarterly Report");
        expect(markdown).toContain(
            "Plain, **bold** and *italic* text, and a [link](https://example.com/).",
        );
        expect(markdown).toContain("- First point\n- Second point");
        expect(markdown).toContain("## گزارش فصل");
        expect(markdown).toContain("این یک نمونه است.");
        expect(warnings).toBe(0);
    });

    it("reports a table as text rows", async () => {
        const { markdown } = await docxToMarkdown(makeDocx(), "skip");
        expect(markdown).toContain("| Name | Value |\n| --- | --- |\n| Tax | 9% |");
    });

    it("leaves pictures out, or embeds them", async () => {
        const skipped = await docxToMarkdown(makeDocx(PICTURE_BODY, true), "skip");
        expect(skipped.images).toBe(1);
        expect(skipped.markdown).toBe("Before");
        const embedded = await docxToMarkdown(makeDocx(PICTURE_BODY, true), "embed");
        expect(embedded.images).toBe(1);
        expect(embedded.markdown).toMatch(
            /^Before\n\n!\[Logo\]\(data:image\/png;base64,[A-Za-z0-9+/=]+\)$/,
        );
    });

    it("refuses a file that is not a DOCX", async () => {
        await expect(
            docxToMarkdown(new TextEncoder().encode("hello world, not a zip"), "skip"),
        ).rejects.toThrow(/not a DOCX/);
        // A ZIP without the Word parts.
        const { makeZip } = await import("@handyweb/core/files");
        await expect(
            docxToMarkdown(
                makeZip([{ name: "a.txt", data: new TextEncoder().encode("x") }]),
                "skip",
            ),
        ).rejects.toThrow(/not a DOCX/);
    });

    it("reads the unpacked size from the ZIP directory", () => {
        const bytes = makeDocx();
        const size = unpackedSize(bytes);
        expect(size).toBeGreaterThan(500);
        expect(unpackedSize(new Uint8Array(10))).toBeNull();
    });

    it("names the file", () => {
        expect(markdownName("Report 2024.DOCX")).toBe("Report 2024.md");
        expect(markdownName("")).toBe("document.md");
    });
});

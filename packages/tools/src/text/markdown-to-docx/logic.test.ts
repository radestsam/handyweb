// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { unzipSync } from "fflate";
import { docxToMarkdown } from "../docx-to-markdown/logic";
import { segments, startsRtl, xml } from "./docx";
import { docxName, markdownToDocx } from "./logic";

const parts = (bytes: Uint8Array) =>
    Object.fromEntries(
        Object.entries(unzipSync(bytes)).map(([name, data]) => [
            name,
            new TextDecoder().decode(data),
        ]),
    );

/** Reads the Markdown of a DOCX back with the DOCX to Markdown tool. */
const roundTrip = async (markdown: string, direction: "auto" | "rtl" | "ltr" = "auto") =>
    (await docxToMarkdown((await markdownToDocx(markdown, direction)).bytes, "skip")).markdown;

describe("markdown to docx", () => {
    it("writes well-formed XML in every part", async () => {
        const { bytes } = await markdownToDocx(
            "# Title\n\nText with **bold**, *italic*, ~~gone~~, `code`, and [a link](https://example.com/?a=1&b=2).\n\n- one\n  - two\n\n1. first\n2. second\n\n> quote\n\n```\ncode & <tags>\n```\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n---\n",
            "auto",
        );
        for (const [name, text] of Object.entries(parts(bytes))) {
            const document = new DOMParser().parseFromString(text, "application/xml");
            expect(document.querySelector("parsererror"), name).toBeNull();
        }
    });

    it("has the parts Word needs", async () => {
        const { bytes } = await markdownToDocx("Hello", "auto");
        expect(Object.keys(parts(bytes)).sort()).toEqual([
            "[Content_Types].xml",
            "_rels/.rels",
            "word/_rels/document.xml.rels",
            "word/document.xml",
            "word/numbering.xml",
            "word/settings.xml",
            "word/styles.xml",
        ]);
        // No author, date, or application name.
        expect(JSON.stringify(parts(bytes))).not.toMatch(/docProps|dc:creator|Application/);
    });

    it("keeps headings, text styles, links, lists, and tables", async () => {
        const result = await roundTrip(
            "# Title\n\n## Part\n\nText with **bold** and *italic* and [a link](https://example.com/).\n\n- one\n- two\n\n1. first\n2. second\n\n| a | b |\n|---|---|\n| 1 | 2 |",
        );
        expect(result).toContain("# Title");
        expect(result).toContain("## Part");
        expect(result).toContain("**bold** and *italic* and [a link](https://example.com/)");
        expect(result).toContain("- one\n- two");
        expect(result).toContain("1. first\n2. second");
        expect(result).toContain("| **a** | **b** |\n| --- | --- |\n| 1 | 2 |");
    });

    it("keeps nested lists and a list that starts at another number", async () => {
        const result = await roundTrip("- a\n  - b\n    - c\n- d\n\n3. three\n4. four");
        expect(result).toContain("- a\n    - b\n        - c\n- d");
        // mammoth does not read the start number, so it is checked in the numbering part.
        const { bytes } = await markdownToDocx("3. three\n4. four", "auto");
        expect(parts(bytes)["word/numbering.xml"]).toContain('<w:startOverride w:val="3"/>');
    });

    it("keeps Persian text, and marks it right to left", async () => {
        const markdown = "# گزارش\n\nاین یک **نمونه** است و 2024 نیز می‌آید.\n\n- نخست\n- دوم";
        const result = await roundTrip(markdown);
        expect(result).toContain("# گزارش");
        expect(result).toContain("این یک **نمونه** است");
        const { bytes } = await markdownToDocx(markdown, "auto");
        const document = parts(bytes)["word/document.xml"] as string;
        expect(document).toContain("<w:bidi/>");
        expect(document).toContain("<w:rtl/>");
        // The bold Persian word also gets the complex-script bold.
        expect(document).toMatch(/<w:b\/><w:bCs\/>[^]*?<w:rtl\/>/);
    });

    it("chooses the direction for each paragraph, or sets it for all", async () => {
        const markdown = "English text\n\nمتن فارسی";
        const auto = parts((await markdownToDocx(markdown, "auto")).bytes)[
            "word/document.xml"
        ] as string;
        expect(auto.match(/<w:bidi\/>/g)?.length).toBe(1);
        const rtl = parts((await markdownToDocx(markdown, "rtl")).bytes)[
            "word/document.xml"
        ] as string;
        expect(rtl.match(/<w:bidi\/>/g)?.length).toBe(2);
        const ltr = parts((await markdownToDocx(markdown, "ltr")).bytes)[
            "word/document.xml"
        ] as string;
        expect(ltr).not.toContain("<w:bidi/>");
    });

    it("writes a picture as its alt text and counts it", async () => {
        const result = await markdownToDocx("![A cat](cat.png)", "auto");
        expect(result.images).toBe(1);
        expect(parts(result.bytes)["word/document.xml"]).toContain("[A cat]");
    });

    it("escapes XML marks and drops raw HTML tags", async () => {
        const { bytes } = await markdownToDocx(
            "a < b & c\n\n<div>inside</div>\n\n```\n<x>&\n```",
            "auto",
        );
        const document = parts(bytes)["word/document.xml"] as string;
        expect(document).toContain("a &lt; b &amp; c");
        expect(document).toContain("inside");
        expect(document).not.toContain("<div>");
        expect(document).toContain("&lt;x&gt;&amp;");
    });

    it("writes task lists and quotes", async () => {
        const { bytes } = await markdownToDocx("- [x] done\n- [ ] todo\n\n> quoted", "auto");
        const document = parts(bytes)["word/document.xml"] as string;
        expect(document).toContain("☑ ");
        expect(document).toContain("☐ ");
        expect(document).toContain("<w:pBdr><w:left");
    });

    it("refuses empty or too long text", async () => {
        await expect(markdownToDocx("  \n ", "auto")).rejects.toThrow(/Write the Markdown/);
        await expect(markdownToDocx("a".repeat(2_000_001), "auto")).rejects.toThrow(/longer than/);
    });

    it("splits text by script, and finds the direction of a text", () => {
        expect(segments("hello سلام دنیا 12 bye")).toEqual([
            { text: "hello ", rtl: false },
            { text: "سلام دنیا", rtl: true },
            { text: " 12 bye", rtl: false },
        ]);
        expect(startsRtl("123 سلام")).toBe(true);
        expect(startsRtl("hello سلام")).toBe(false);
        expect(startsRtl("12 34")).toBe(false);
        expect(xml('a<b>&"\u0001')).toBe("a&lt;b&gt;&amp;&quot;");
    });

    it("names the file", () => {
        expect(docxName("notes.md")).toBe("notes.docx");
        expect(docxName("")).toBe("document.docx");
        expect(docxName(undefined)).toBe("document.docx");
    });
});

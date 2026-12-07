// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { FONTS, boldWeight, fontById, fontStack, fontsFor } from "./fonts";
import { LOADER_IDS } from "./font-loaders";
import {
    checkMarkdown,
    convertMarkdown,
    documentTitle,
    fontShorthands,
    fontsInUse,
    marginMm,
    MAX_CHARS,
    pageCss,
    pageDirection,
    preparePageBreaks,
    sheetVars,
    styleVars,
    type Options,
} from "./logic";

const OPTIONS: Options = {
    pageSize: "a4",
    margin: "normal",
    textSize: "medium",
    direction: "auto",
    fonts: { body: "vazirmatn", heading: "lalezar", code: "fira-code" },
};

describe("font list", () => {
    it("has a loader for every font and no loader without a font", () => {
        expect([...LOADER_IDS].sort()).toEqual(FONTS.map((font) => font.id).sort());
    });

    it("offers at least one font for each role", () => {
        for (const role of ["body", "heading", "code"] as const)
            expect(fontsFor(role).length).toBeGreaterThan(0);
    });

    it("offers only monospace fonts for code and none for text", () => {
        expect(fontsFor("code").every((font) => font.mono)).toBe(true);
        expect(fontsFor("body").some((font) => font.mono)).toBe(false);
    });

    it("keeps Lalezar to headings", () => {
        expect(fontsFor("body").map((font) => font.id)).not.toContain("lalezar");
        expect(fontsFor("heading").map((font) => font.id)).toContain("lalezar");
    });

    it("puts the fallback fonts after the chosen font", () => {
        const stack = fontStack(fontById("inter")!);
        expect(stack.startsWith('"Inter Variable", "Estedad HW", "Noto Sans HW"')).toBe(true);
        expect(fontStack(fontById("fira-code")!)).toContain("monospace");
    });

    it("keeps the bold weight inside the range of the font", () => {
        expect(boldWeight(fontById("lalezar")!)).toBe(400);
        expect(boldWeight(fontById("noto-naskh-arabic")!)).toBe(700);
        expect(boldWeight(fontById("vazirmatn")!)).toBe(700);
    });
});

describe("preparePageBreaks", () => {
    it("turns both forms into a break block", () => {
        const out = preparePageBreaks("a\n\n<!-- pagebreak -->\n\nb\n\n\\pagebreak\n\nc");
        expect(out.match(/hw-md-break/g)).toHaveLength(2);
        expect(out).not.toContain("pagebreak");
    });

    it("ignores a break line inside a code fence", () => {
        const out = preparePageBreaks("```\n<!-- pagebreak -->\n```\n");
        expect(out).toContain("<!-- pagebreak -->");
        expect(out).not.toContain("hw-md-break");
    });

    it("ignores text that only contains the words", () => {
        expect(preparePageBreaks("write \\pagebreak here")).not.toContain("hw-md-break");
    });
});

describe("convertMarkdown", () => {
    it("converts headings, lists, tables, and Persian text", () => {
        const { html } = convertMarkdown(
            "# سلام\n\n- یک\n- **دو**\n\n| a | b |\n|---|---|\n| 1 | 2 |",
            "auto",
        );
        expect(html).toContain("<h1");
        expect(html).toContain("سلام");
        expect(html).toContain("<strong>دو</strong>");
        expect(html).toContain("<table");
    });

    it("gives every text block its own direction when the direction is auto", () => {
        const { html } = convertMarkdown("# Title\n\nمتن فارسی", "auto");
        expect(html).toMatch(/<h1[^>]*dir="auto"/);
        expect(html).toMatch(/<p[^>]*dir="auto"/);
    });

    it("leaves the blocks alone when the direction is forced", () => {
        expect(convertMarkdown("text", "rtl").html).not.toContain('dir="auto"');
    });

    it("keeps code left to right", () => {
        const { html } = convertMarkdown("`x`\n\n```\ny\n```", "rtl");
        expect(html).toMatch(/<pre[^>]*dir="ltr"/);
        expect(html).toMatch(/<code[^>]*dir="ltr"/);
    });

    it("puts a break block where the page break line is", () => {
        expect(convertMarkdown("a\n\n<!-- pagebreak -->\n\nb", "auto").html).toContain(
            'class="hw-md-break"',
        );
    });

    it("removes scripts, handlers, styles, forms, and javascript links", () => {
        const { html } = convertMarkdown(
            '<script>alert(1)</script>\n\n<p style="color:red" onclick="x()">t</p>\n\n<form action="/x"><input name="a"><button>go</button></form>\n\n[c](javascript:alert(3))',
            "auto",
        );
        expect(html).not.toMatch(/<script|onclick|style=|<form|<button|<input|javascript:/i);
    });

    it("replaces a remote image with a label and counts it", () => {
        const { html, blockedImages } = convertMarkdown(
            "![a logo](https://example.com/x.png) and ![](/local.png)",
            "auto",
        );
        expect(blockedImages).toBe(2);
        expect(html).not.toContain("<img");
        expect(html).not.toContain("example.com");
        expect(html).toContain("[a logo]");
        expect(html).toContain("[image]");
    });

    it("keeps an image that is inside the text", () => {
        const { html, blockedImages } = convertMarkdown(
            "![dot](data:image/png;base64,iVBORw0KGgo=)",
            "auto",
        );
        expect(blockedImages).toBe(0);
        expect(html).toContain("<img");
    });

    it("blocks a data URL that is not an image", () => {
        const { blockedImages } = convertMarkdown(
            '<img src="data:text/html;base64,PHNjcmlwdD4=">',
            "auto",
        );
        expect(blockedImages).toBe(1);
    });

    it("blocks srcset and picture sources", () => {
        const { html } = convertMarkdown(
            '<picture><source srcset="https://example.com/a.png"><img src="data:image/png;base64,AA==" srcset="https://example.com/b.png"></picture>',
            "auto",
        );
        expect(html).not.toContain("example.com");
    });

    it("keeps task list boxes and drops other inputs", () => {
        const { html } = convertMarkdown(
            "- [x] done\n- [ ] open\n\n<input type=text value=a>",
            "auto",
        );
        expect(html.match(/type="checkbox"/g)).toHaveLength(2);
        expect(html).not.toContain('type="text"');
    });

    it("gives links a safe rel", () => {
        expect(convertMarkdown("[a](https://example.com)", "auto").html).toContain(
            'rel="noopener noreferrer"',
        );
    });
});

describe("documentTitle", () => {
    it("uses the first level 1 heading", () => {
        expect(documentTitle("intro\n\n# **My** [notes](http://x.y)\n\n# Second")).toBe("My notes");
    });

    it("uses a Persian heading", () => {
        expect(documentTitle("# گزارش سالانه")).toBe("گزارش سالانه");
    });

    it("skips a heading inside a code fence", () => {
        expect(documentTitle("```\n# not a title\n```\n", "report.md")).toBe("report");
    });

    it("falls back to the file name, then to document", () => {
        expect(documentTitle("no heading", "my-file.md")).toBe("my-file");
        expect(documentTitle("no heading", null)).toBe("document");
        expect(documentTitle("", "")).toBe("document");
    });

    it("never holds a path character", () => {
        expect(documentTitle("# a/b:c")).toBe("a_b_c");
    });
});

describe("page and style", () => {
    it("writes the page rule with no margin, so the browser prints no header or footer", () => {
        expect(pageCss({ pageSize: "a4" })).toBe("@page{size:A4;margin:0}");
        expect(pageCss({ pageSize: "letter" })).toBe("@page{size:Letter;margin:0}");
    });

    it("gives the margin of the page in millimeters", () => {
        expect(marginMm({ margin: "narrow" })).toBe(12);
        expect(marginMm({ margin: "normal" })).toBe(20);
        expect(marginMm({ margin: "wide" })).toBe(28);
        expect(styleVars(OPTIONS)["--hw-md-margin"]).toBe("20mm");
    });

    it("shapes the preview sheet like the page", () => {
        expect(sheetVars(OPTIONS)).toEqual({
            "--hw-sheet-mm": "210",
            "--hw-sheet-ratio": "210 / 297",
            "--hw-md-pt": "12",
            "--hw-md-margin-mm": "20",
        });
        expect(sheetVars({ ...OPTIONS, pageSize: "letter" })["--hw-sheet-ratio"]).toBe(
            "215.9 / 279.4",
        );
    });

    it("sets the fonts and the size", () => {
        const vars = styleVars(OPTIONS);
        expect(vars["--hw-md-body"]).toContain("Vazirmatn Variable");
        expect(vars["--hw-md-heading"]).toContain("Lalezar");
        expect(vars["--hw-md-code"]).toContain("Fira Code Variable");
        expect(vars["--hw-md-size"]).toBe("12pt");
        expect(vars["--hw-md-heading-weight"]).toBe("400");
        expect(vars["--hw-md-bold"]).toBe("700");
    });

    it("falls back to a known font for an unknown id", () => {
        const vars = styleVars({
            ...OPTIONS,
            fonts: { body: "nope", heading: "nope", code: "nope" },
        });
        expect(vars["--hw-md-body"]).toContain("Vazirmatn Variable");
    });

    it("lists each font once", () => {
        const ids = fontsInUse({
            ...OPTIONS,
            fonts: { body: "inter", heading: "inter", code: "fira-code" },
        }).map((font) => font.id);
        expect(ids).toEqual(["inter", "fira-code"]);
    });

    it("asks for the weights and the fallback fonts before printing", () => {
        const list = fontShorthands(OPTIONS);
        expect(list).toContain('400 1em "Vazirmatn Variable"');
        expect(list).toContain('400 1em "Lalezar"');
        expect(list).toContain('400 1em "Estedad HW"');
    });

    it("keeps the page left to right in auto mode", () => {
        expect(pageDirection("auto")).toBe("ltr");
        expect(pageDirection("rtl")).toBe("rtl");
    });
});

describe("checkMarkdown", () => {
    it("accepts the limit and refuses more", () => {
        expect(() => checkMarkdown("a".repeat(MAX_CHARS))).not.toThrow();
        expect(() => checkMarkdown("a".repeat(MAX_CHARS + 1))).toThrow();
    });
});

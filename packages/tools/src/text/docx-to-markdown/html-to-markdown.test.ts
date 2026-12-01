// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { escapeText, htmlToMarkdown } from "./html-to-markdown";

describe("html to markdown", () => {
    it("writes headings and paragraphs", () => {
        expect(htmlToMarkdown("<h1>Title</h1><p>One.</p><h3>Sub</h3><p>Two.</p>")).toBe(
            "# Title\n\nOne.\n\n### Sub\n\nTwo.",
        );
    });

    it("keeps the spaces outside bold and italic marks", () => {
        expect(htmlToMarkdown("<p>a <strong>b </strong>c <em> d</em></p>")).toBe("a **b** c  *d*");
    });

    it("writes links, line breaks, and pictures", () => {
        expect(htmlToMarkdown('<p>See <a href="https://a.test/x y">this</a><br>now</p>')).toBe(
            "See [this](https://a.test/x%20y)  \nnow",
        );
        expect(htmlToMarkdown('<p><img src="data:image/png;base64,AA" alt="Logo"></p>')).toBe(
            "![Logo](data:image/png;base64,AA)",
        );
        expect(htmlToMarkdown('<p>x<img src="" alt="Logo"></p>')).toBe("x");
    });

    it("writes bullet, numbered, and nested lists", () => {
        expect(htmlToMarkdown("<ul><li>a<ul><li>b</li></ul></li><li>c</li></ul>")).toBe(
            "- a\n    - b\n- c",
        );
        expect(htmlToMarkdown("<ol><li>one</li><li>two</li></ol>")).toBe("1. one\n2. two");
    });

    it("writes a table with a header row and escapes pipes", () => {
        expect(
            htmlToMarkdown(
                "<table><tr><td><p>A</p></td><td>B|C</td></tr><tr><td>1</td></tr></table>",
            ),
        ).toBe("| A | B\\|C |\n| --- | --- |\n| 1 |  |");
    });

    it("escapes marks in the text", () => {
        expect(escapeText("a*b_c [x] <y> `z`")).toBe("a\\*b\\_c \\[x\\] \\<y\\> \\`z\\`");
        expect(htmlToMarkdown("<p># not a heading</p>")).toBe("\\# not a heading");
        expect(htmlToMarkdown("<p>1. not a list</p>")).toBe("1\\. not a list");
    });

    it("keeps Persian text and ignores a script", () => {
        expect(htmlToMarkdown("<p>سلام <b>دنیا</b></p><script>alert(1)</script>")).toContain(
            "سلام **دنیا**",
        );
    });
});

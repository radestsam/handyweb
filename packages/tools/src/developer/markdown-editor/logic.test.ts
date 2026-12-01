// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { htmlDocument, htmlToPlainText, markdownToHtml } from "./logic";

describe("markdownToHtml", () => {
    it("converts headings, lists, emphasis, and Persian text", () => {
        const html = markdownToHtml("# سلام\n\n- یک\n- **دو**\n\n`code`");
        expect(html).toContain("<h1>سلام</h1>");
        expect(html).toContain("<li><strong>دو</strong></li>");
        expect(html).toContain("<code>code</code>");
    });

    it("converts GitHub tables", () => {
        expect(markdownToHtml("| a | b |\n|---|---|\n| 1 | 2 |")).toContain("<table>");
    });

    it("removes scripts, event handlers, and javascript: links", () => {
        const html = markdownToHtml(
            '<script>alert(1)</script>\n\n<img src="x.png" onerror="alert(2)">\n\n[click](javascript:alert(3))',
        );
        expect(html).not.toMatch(/<script|onerror|javascript:/i);
        expect(html).toContain('<img src="x.png">');
    });
});

describe("htmlDocument", () => {
    it("wraps the body in a page", () => {
        const page = htmlDocument("<p>x</p>", "My <notes>", true);
        expect(page).toContain('<html dir="rtl" lang="fa">');
        expect(page).toContain("<title>My notes</title>");
        expect(page).toContain("<p>x</p>");
    });
});

describe("htmlToPlainText", () => {
    it("turns blocks into lines and lists into marks", () => {
        const text = htmlToPlainText(
            markdownToHtml("# Title\n\nSome **bold** text.\n\n- one\n- two\n\n1. first\n2. second"),
        );
        expect(text).toBe("Title\n\nSome bold text.\n\n• one\n• two\n\n1. first\n2. second");
    });

    it("writes table rows with bars and keeps Persian text", () => {
        const text = htmlToPlainText(markdownToHtml("| a | ب |\n|---|---|\n| 1 | ۲ |"));
        expect(text).toContain("a | ب");
        expect(text).toContain("1 | ۲");
    });

    it("keeps the lines of a code block and the alt text of an image", () => {
        const text = htmlToPlainText(
            markdownToHtml("```\nline 1\n  line 2\n```\n\n![a cat](cat.png)"),
        );
        expect(text).toContain("line 1\n  line 2");
        expect(text).toContain("[a cat]");
    });

    it("returns nothing for empty input", () => {
        expect(htmlToPlainText("")).toBe("");
    });
});

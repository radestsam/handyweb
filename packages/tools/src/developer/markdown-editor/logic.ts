import DOMPurify from "dompurify";
import { marked } from "marked";

/*
 * Markdown to safe HTML. marked turns GitHub-flavored Markdown into HTML, and
 * DOMPurify removes scripts, event handlers, and javascript: links from the
 * result. The preview shows the clean HTML in the same sandboxed frame as the
 * HTML previewer, so remote images do not load either.
 */

export function markdownToHtml(markdown: string): string {
    // DOMPurify needs a DOM. The page is built on the server, where there is
    // none, so the result is empty there. Never return HTML that is not clean.
    if (!DOMPurify.isSupported) return "";
    const raw = marked.parse(markdown, { async: false, gfm: true, breaks: false }) as string;
    return DOMPurify.sanitize(raw, { USE_PROFILES: { html: true } });
}

/** A full HTML page with the converted Markdown, for download. */
export function htmlDocument(body: string, title: string, rtl: boolean): string {
    const safeTitle = title.replace(/[<>&"]/g, "");
    return `<!doctype html>\n<html${rtl ? ' dir="rtl" lang="fa"' : ""}>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width">\n<title>${safeTitle}</title>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
}

const BLOCKS = new Set([
    "P",
    "DIV",
    "H1",
    "H2",
    "H3",
    "H4",
    "H5",
    "H6",
    "BLOCKQUOTE",
    "PRE",
    "UL",
    "OL",
    "TABLE",
    "HR",
    "SECTION",
]);

/** The plain text of one node. `pre` keeps spaces and line breaks. */
function textOf(node: Node, pre: boolean): string {
    if (node.nodeType === 3) {
        const text = node.textContent ?? "";
        return pre ? text : text.replace(/\s+/g, " ");
    }
    if (node.nodeType !== 1) return "";
    const element = node as Element;
    const tag = element.tagName;
    if (tag === "BR") return "\n";
    if (tag === "HR") return "\n――――――――\n";
    if (tag === "IMG") {
        const alt = element.getAttribute("alt")?.trim();
        return alt ? `[${alt}]` : "";
    }
    const inPre = pre || tag === "PRE";
    if (tag === "UL" || tag === "OL") {
        let index = 0;
        let list = "";
        for (const child of Array.from(element.children)) {
            if (child.tagName !== "LI") continue;
            index++;
            const mark = tag === "OL" ? `${index}. ` : "• ";
            list += `${mark}${textOf(child, false).trim()}\n`;
        }
        return `\n${list}\n`;
    }
    if (tag === "TR")
        return `${Array.from(element.children)
            .map((cell) => textOf(cell, false).trim())
            .join(" | ")}\n`;
    let inner = "";
    for (const child of Array.from(element.childNodes)) inner += textOf(child, inPre);
    if (BLOCKS.has(tag))
        return `\n${inner.trim() === "" ? "" : inner.replace(/^\n+|\n+$/g, "")}\n\n`;
    return inner;
}

/**
 * The text of clean HTML for a text-only output such as a PDF. Headings and
 * paragraphs become lines, lists get a mark, and table rows use " | ". The
 * HTML must come from `markdownToHtml`, which is already sanitized.
 */
export function htmlToPlainText(html: string): string {
    if (typeof DOMParser === "undefined") return "";
    const document = new DOMParser().parseFromString(html, "text/html");
    return textOf(document.body, false)
        .replace(/[ \t]+\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

/**
 * Turns the HTML that mammoth writes into Markdown. The HTML is simple and
 * regular: headings, paragraphs, bold and italic text, links, pictures, lists,
 * and tables. A tag that is not known keeps its text. The browser parses the
 * HTML into an inert document, so no script runs and no picture loads.
 */

/** Escapes the characters that Markdown reads as marks, in running text. */
export function escapeText(text: string): string {
    return text.replace(/[\\`*_[\]<>|]/g, "\\$&").replace(/&(?=[a-z#])/gi, "\\&");
}

/** Escapes a mark at the start of a line, such as `#`, `-`, `+`, `>`, or `1.`. */
function escapeLineStart(text: string): string {
    return text
        .replace(/^(\s*)(#{1,6})(\s|$)/gm, "$1\\$2$3")
        .replace(/^(\s*)([-+])(\s)/gm, "$1\\$2$3")
        .replace(/^(\s*)(\d+)([.)])(\s)/gm, "$1$2\\$3$4");
}

const BLOCK_TAGS = new Set([
    "p",
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "ul",
    "ol",
    "li",
    "table",
    "blockquote",
    "pre",
    "div",
    "hr",
]);

/** Wraps text in a mark, keeping spaces at the edges outside the mark. */
function wrap(text: string, mark: string): string {
    const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(text) as RegExpExecArray;
    const [, before = "", body = "", after = ""] = match;
    return body === "" ? text : `${before}${mark}${body}${mark}${after}`;
}

function inline(node: Node): string {
    if (node.nodeType === 3) return escapeText((node.textContent ?? "").replace(/\s+/g, " "));
    if (!(node instanceof Element)) return "";
    const tag = node.tagName.toLowerCase();
    const inner = () => Array.from(node.childNodes).map(inline).join("");
    switch (tag) {
        case "strong":
        case "b":
            return wrap(inner(), "**");
        case "em":
        case "i":
            return wrap(inner(), "*");
        case "code":
            return wrap(node.textContent ?? "", "`");
        case "a": {
            const href = node.getAttribute("href") ?? "";
            const text = inner();
            return href === "" || text.trim() === ""
                ? text
                : `[${text}](${href.replace(/[()\s]/g, encodeURIComponent)})`;
        }
        case "img": {
            const src = node.getAttribute("src") ?? "";
            const alt = escapeText(node.getAttribute("alt") ?? "");
            return src === "" ? "" : `![${alt}](${src})`;
        }
        case "br":
            return "  \n";
        default:
            return inner();
    }
}

/** The inline Markdown of a block that holds text, with the spaces trimmed. */
function textOf(node: Element): string {
    return Array.from(node.childNodes)
        .map(inline)
        .join("")
        .replace(/[ \t]+\n/g, "  \n")
        .trim();
}

/** The text of a table cell on one line. The pipes are already escaped by the text rule. */
function cell(node: Element): string {
    return textOf(node).replace(/\s*\n\s*/g, " ");
}

function table(node: Element): string {
    const rows = Array.from(node.querySelectorAll("tr")).map((row) =>
        Array.from(row.children)
            .filter((child) => /^t[dh]$/i.test(child.tagName))
            .map((child) => cell(child)),
    );
    const width = Math.max(0, ...rows.map((row) => row.length));
    if (width === 0) return "";
    const line = (row: string[]) =>
        `| ${Array.from({ length: width }, (_, i) => row[i] ?? "").join(" | ")} |`;
    const [head = [], ...body] = rows;
    return [
        line(head),
        `| ${Array.from({ length: width }, () => "---").join(" | ")} |`,
        ...body.map(line),
    ].join("\n");
}

function list(node: Element, depth: number): string {
    const ordered = node.tagName.toLowerCase() === "ol";
    const lines: string[] = [];
    let number = 1;
    for (const item of Array.from(node.children)) {
        if (item.tagName.toLowerCase() !== "li") continue;
        const mark = ordered ? `${number++}.` : "-";
        const indent = " ".repeat(depth * 4);
        const own: string[] = [];
        const nested: string[] = [];
        for (const child of Array.from(item.childNodes)) {
            if (child instanceof Element && /^[uo]l$/i.test(child.tagName))
                nested.push(list(child, depth + 1));
            else own.push(inline(child));
        }
        const text = escapeLineStart(own.join("").trim()).replace(
            /\n/g,
            `\n${indent}${" ".repeat(mark.length + 1)}`,
        );
        lines.push(`${indent}${mark} ${text}`);
        lines.push(...nested);
    }
    return lines.join("\n");
}

function block(node: Element): string {
    const tag = node.tagName.toLowerCase();
    if (/^h[1-6]$/.test(tag)) {
        const text = textOf(node);
        return text === "" ? "" : `${"#".repeat(Number(tag[1]))} ${text}`;
    }
    switch (tag) {
        case "ul":
        case "ol":
            return list(node, 0);
        case "table":
            return table(node);
        case "blockquote":
            return blocks(node)
                .split("\n")
                .map((line) => (line === "" ? ">" : `> ${line}`))
                .join("\n");
        case "pre":
            return `\`\`\`\n${(node.textContent ?? "").replace(/\n$/, "")}\n\`\`\``;
        case "hr":
            return "---";
        case "p":
            return escapeLineStart(textOf(node));
        default:
            return blocks(node);
    }
}

/** The Markdown of the children of a node, one block after another. */
function blocks(parent: Node): string {
    const out: string[] = [];
    let run = "";
    const flush = () => {
        const text = run.trim();
        if (text !== "") out.push(escapeLineStart(text));
        run = "";
    };
    for (const node of Array.from(parent.childNodes)) {
        if (node instanceof Element && BLOCK_TAGS.has(node.tagName.toLowerCase())) {
            flush();
            const text = block(node);
            if (text !== "") out.push(text);
        } else run += inline(node);
    }
    flush();
    return out.join("\n\n");
}

/** Converts an HTML string to Markdown. */
export function htmlToMarkdown(html: string): string {
    const document = new DOMParser().parseFromString(html, "text/html");
    return blocks(document.body)
        .replace(/\n{3,}/g, "\n\n")
        .trim();
}

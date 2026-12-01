import { safeFileName } from "@handyweb/core/files";

/** The part of a pdf.js text item that the Markdown output uses. */
export interface RichPiece {
    str: string;
    hasEOL: boolean;
    /** The height of the text, close to the font size, in PDF points. */
    height: number;
}

/** One line of a page, with the height of its biggest text. */
export interface RichLine {
    text: string;
    height: number;
}

/** Joins the text items of one page into lines. An empty line has no text. */
export function pageLines(items: readonly RichPiece[]): RichLine[] {
    const lines: RichLine[] = [];
    let text = "";
    let height = 0;
    const flush = () => {
        lines.push({ text: text.replace(/[ \t ]+$/u, "").replace(/^[ \t]+/u, ""), height });
        text = "";
        height = 0;
    };
    for (const item of items) {
        text += item.str;
        if (item.str.trim() !== "") height = Math.max(height, item.height);
        if (item.hasEOL) flush();
    }
    if (text.trim() !== "") flush();
    return lines;
}

/**
 * The most common text height of the document, counted by letters. This is
 * the size of the body text, so a heading is a line that is bigger than it.
 */
export function bodyHeight(pages: readonly RichLine[][]): number {
    const counts = new Map<number, number>();
    for (const page of pages)
        for (const line of page) {
            if (line.text === "" || line.height <= 0) continue;
            const key = Math.round(line.height * 2) / 2;
            counts.set(key, (counts.get(key) ?? 0) + line.text.length);
        }
    let best = 0;
    let most = 0;
    for (const [height, count] of counts)
        if (count > most) {
            best = height;
            most = count;
        }
    return best;
}

const BULLET = /^[•◦▪▫●○■□‣⁃∙·]\s+/u;
const DASH_BULLET = /^[-–—*]\s+/;
const NUMBERED = /^(\d{1,3}|[۰-۹]{1,3})[.)]\s+/u;
/** Marks that end a sentence, so the next line starts a new paragraph. */
const END = /[.!?؟:;…»”")\]]$/u;
/** The longest line that can be a heading, in characters. */
const HEADING_CHARS = 120;

/** Escapes the Markdown marks that would change the text. */
export function escapeMarkdown(text: string): string {
    return text.replace(/([\\*_`])/g, "\\$1").replace(/^([#>+-])/, "\\$1");
}

type Kind =
    | { type: "empty" }
    | { type: "heading"; level: 1 | 2 | 3; text: string }
    | { type: "item"; text: string; mark: string }
    | { type: "text"; text: string };

function classify(line: RichLine, body: number): Kind {
    if (line.text === "") return { type: "empty" };
    const ratio = body > 0 && line.height > 0 ? line.height / body : 1;
    if (ratio >= 1.15 && line.text.length <= HEADING_CHARS) {
        const level = ratio >= 1.6 ? 1 : ratio >= 1.35 ? 2 : 3;
        return { type: "heading", level, text: escapeMarkdown(line.text) };
    }
    const bullet = BULLET.exec(line.text) ?? DASH_BULLET.exec(line.text);
    if (bullet)
        return { type: "item", mark: "-", text: escapeMarkdown(line.text.slice(bullet[0].length)) };
    const numbered = NUMBERED.exec(line.text);
    if (numbered)
        return {
            type: "item",
            mark: `${numbered[1]}.`,
            text: escapeMarkdown(line.text.slice(numbered[0].length)),
        };
    return { type: "text", text: escapeMarkdown(line.text) };
}

/**
 * Turns the lines of one page into Markdown. This is a guess from the size and
 * the shape of the lines: bigger lines become headings, lines that start with
 * a bullet or a number become list items, and lines that do not end a sentence
 * join the next line.
 */
export function pageMarkdown(lines: readonly RichLine[], body: number): string {
    const blocks: string[] = [];
    let paragraph = "";
    let lastItem = -1;
    const closeParagraph = () => {
        if (paragraph !== "") blocks.push(paragraph);
        paragraph = "";
    };
    for (const line of lines) {
        const kind = classify(line, body);
        if (kind.type === "empty") {
            closeParagraph();
            lastItem = -1;
        } else if (kind.type === "heading") {
            closeParagraph();
            lastItem = -1;
            blocks.push(`${"#".repeat(kind.level)} ${kind.text}`);
        } else if (kind.type === "item") {
            closeParagraph();
            // Items of one list stay together, with no empty line between.
            const text = `${kind.mark} ${kind.text}`;
            const previous = blocks[lastItem];
            if (lastItem === blocks.length - 1 && previous !== undefined)
                blocks[lastItem] = `${previous}\n${text}`;
            else {
                blocks.push(text);
                lastItem = blocks.length - 1;
            }
        } else {
            lastItem = -1;
            if (paragraph !== "" && !END.test(paragraph)) paragraph += ` ${kind.text}`;
            else {
                closeParagraph();
                paragraph = kind.text;
            }
        }
    }
    closeParagraph();
    return blocks.join("\n\n");
}

/** Joins the pages. With headers, each page starts with a rule and its number. */
export function joinMarkdown(
    pages: readonly string[],
    headers: boolean,
    label: (page: number) => string,
): string {
    if (!headers) return pages.filter((text) => text !== "").join("\n\n");
    return pages.map((text, index) => `---\n\n*${label(index + 1)}*\n\n${text}`).join("\n\n");
}

/** The name of the Markdown file. */
export function markdownName(source: string): string {
    const base = source.replace(/\.pdf$/i, "") || "document";
    return safeFileName(`${base}.md`);
}

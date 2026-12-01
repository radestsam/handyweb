import type { Token, Tokens } from "marked";
import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import {
    buildDocx,
    hyperlink,
    LINE_BREAK,
    paragraph,
    run,
    runs,
    startsRtl,
    table,
    type Link,
    type RunStyle,
} from "./docx";

/** The most characters of Markdown. */
export const MAX_CHARS = 2_000_000;

/** The direction of the text: chosen for each paragraph, or the same for all. */
export type Direction = "auto" | "rtl" | "ltr";

export interface Converted {
    bytes: Uint8Array;
    /** The number of pictures in the Markdown. A picture is written as its alt text. */
    images: number;
}

interface Context {
    direction: Direction;
    links: Link[];
    lists: { ordered: boolean; start: number }[];
    images: number;
}

/** The state of the block that holds the paragraph: how far it is indented and whether it is quoted. */
interface Frame {
    indent: number;
    quote: boolean;
}

const INDENT = 567;

const bidiOf = (context: Context, text: string) =>
    context.direction === "rtl" || (context.direction === "auto" && startsRtl(text));

/** The text of inline tokens, without any style. */
function plain(tokens: Token[] | undefined, fallback = ""): string {
    if (!tokens) return fallback;
    return tokens
        .map((token) => {
            if ("tokens" in token && token.tokens) return plain(token.tokens as Token[]);
            if (token.type === "image") return (token as Tokens.Image).text;
            if (token.type === "br") return "\n";
            return "text" in token ? String(token.text) : "";
        })
        .join("");
}

/** Strips the tags of raw HTML, so only its text stays. */
const stripTags = (html: string) => html.replace(/<[^>]*>/g, "");

function inline(tokens: Token[], context: Context, style: RunStyle = {}): string {
    let out = "";
    for (const token of tokens) {
        switch (token.type) {
            case "strong":
                out += inline((token as Tokens.Strong).tokens, context, { ...style, bold: true });
                break;
            case "em":
                out += inline((token as Tokens.Em).tokens, context, { ...style, italic: true });
                break;
            case "del":
                out += inline((token as Tokens.Del).tokens, context, { ...style, strike: true });
                break;
            case "codespan":
                out += runs((token as Tokens.Codespan).text, { ...style, code: true });
                break;
            case "br":
                out += LINE_BREAK;
                break;
            case "link": {
                const link = token as Tokens.Link;
                const id = `rIdLink${context.links.length + 1}`;
                context.links.push({ id, href: link.href });
                out += hyperlink(id, inline(link.tokens, context, { ...style, link: true }));
                break;
            }
            case "image": {
                context.images++;
                const image = token as Tokens.Image;
                out += runs(image.text === "" ? "[image]" : `[${image.text}]`, {
                    ...style,
                    italic: true,
                });
                break;
            }
            case "html":
                out += runs(stripTags((token as Tokens.HTML).text), style);
                break;
            case "checkbox":
                out += run((token as { checked?: boolean }).checked ? "☑ " : "☐ ", style, false);
                break;
            default: {
                const withTokens = token as { tokens?: Token[]; text?: string };
                if (withTokens.tokens) out += inline(withTokens.tokens, context, style);
                else out += runs(withTokens.text ?? "", style);
            }
        }
    }
    return out;
}

function listBlock(list: Tokens.List, context: Context, frame: Frame, level: number): string {
    context.lists.push({ ordered: list.ordered, start: Number(list.start) || 1 });
    const id = context.lists.length;
    let out = "";
    for (const item of list.items) {
        let first = true;
        const task = (item as { task?: boolean }).task;
        for (const token of item.tokens) {
            if (token.type === "list") {
                out += listBlock(token as Tokens.List, context, frame, level + 1);
                continue;
            }
            if (token.type === "checkbox" || token.type === "space") continue;
            const children =
                token.type === "text" || token.type === "paragraph"
                    ? ((token as Tokens.Text).tokens ?? [token])
                    : null;
            if (children) {
                const text = plain(children, (token as Tokens.Text).text);
                const box =
                    task && first
                        ? run((item as { checked?: boolean }).checked ? "☑ " : "☐ ", {}, false)
                        : "";
                out += paragraph(box + inline(children, context), {
                    list: first ? { id, level } : undefined,
                    bidi: bidiOf(context, text),
                    quote: frame.quote,
                    indent: first ? undefined : 720 * (level + 1),
                    after: 60,
                });
                first = false;
            } else {
                // A code block, a table, or a quote inside a list item.
                out += block(token, context, {
                    ...frame,
                    indent: frame.indent + 720 * (level + 1),
                });
            }
        }
    }
    return out;
}

function block(token: Token, context: Context, frame: Frame): string {
    switch (token.type) {
        case "heading": {
            const heading = token as Tokens.Heading;
            return paragraph(inline(heading.tokens, context), {
                style: `Heading${Math.min(6, heading.depth)}`,
                bidi: bidiOf(context, plain(heading.tokens)),
                quote: frame.quote,
                indent: frame.indent || undefined,
            });
        }
        case "paragraph":
        case "text": {
            const paragraphToken = token as Tokens.Paragraph;
            const tokens = paragraphToken.tokens ?? [token];
            return paragraph(inline(tokens, context), {
                bidi: bidiOf(context, plain(tokens, paragraphToken.text)),
                quote: frame.quote,
                indent: frame.indent || undefined,
            });
        }
        case "list":
            return listBlock(token as Tokens.List, context, frame, 0);
        case "blockquote":
            return blocks((token as Tokens.Blockquote).tokens, context, {
                indent: frame.indent + INDENT,
                quote: true,
            });
        case "code": {
            const code = token as Tokens.Code;
            return code.text
                .replace(/\r\n?/g, "\n")
                .split("\n")
                .map((line) =>
                    paragraph(run(line, { code: false }, false), {
                        style: "Code",
                        indent: frame.indent || undefined,
                    }),
                )
                .join("");
        }
        case "hr":
            return paragraph("", { rule: true, indent: frame.indent || undefined });
        case "table": {
            const grid = token as Tokens.Table;
            const cell = (cellToken: Tokens.TableCell, header: boolean) => {
                const text = plain(cellToken.tokens);
                const align = cellToken.align;
                return paragraph(inline(cellToken.tokens, context, header ? { bold: true } : {}), {
                    bidi: bidiOf(context, text),
                    align: align === "center" ? "center" : undefined,
                    after: 0,
                });
            };
            const rows = [
                grid.header.map((cellToken) => cell(cellToken, true)),
                ...grid.rows.map((row) => row.map((cellToken) => cell(cellToken, false))),
            ];
            const headerText = grid.header.map((cellToken) => plain(cellToken.tokens)).join(" ");
            return (
                table({ columns: grid.header.length, bidi: bidiOf(context, headerText), rows }) +
                paragraph("", { after: 0 })
            );
        }
        case "html": {
            const text = stripTags((token as Tokens.HTML).text).trim();
            return text === ""
                ? ""
                : paragraph(runs(text, {}), {
                      bidi: bidiOf(context, text),
                      indent: frame.indent || undefined,
                  });
        }
        default:
            return "";
    }
}

function blocks(tokens: Token[], context: Context, frame: Frame): string {
    return tokens.map((token) => block(token, context, frame)).join("");
}

/**
 * Turns Markdown into a DOCX file. Headings, paragraphs, bold, italic,
 * strikethrough, inline code, links, lists (nested too), task lists, quotes,
 * code blocks, tables, and rules are written as Word styles. Persian and
 * other right-to-left text gets the right-to-left paragraph and run
 * properties, so it reads from the right. A picture is written as its alt
 * text. The file has no author, date, or other metadata.
 */
export async function markdownToDocx(markdown: string, direction: Direction): Promise<Converted> {
    if (markdown.trim() === "")
        throw new ToolFailure("invalid-input", {
            fa: "متن Markdown را بنویسید.",
            en: "Write the Markdown text.",
        });
    if (markdown.length > MAX_CHARS)
        throw new ToolFailure("too-large", {
            fa: "متن از اندازهٔ مجاز (۲ میلیون نویسه) بزرگ‌تر است.",
            en: "The text is longer than the limit (2 million characters).",
        });
    const { marked } = await import("marked");
    const tokens = marked.lexer(markdown);
    const context: Context = { direction, links: [], lists: [], images: 0 };
    const body = blocks(tokens, context, { indent: 0, quote: false });
    return {
        bytes: buildDocx(body === "" ? paragraph("") : body, context.links, context.lists),
        images: context.images,
    };
}

/** The name of the DOCX file. */
export function docxName(title: string | undefined): string {
    const base = (title ?? "").trim().replace(/\.(md|markdown|txt)$/i, "") || "document";
    return safeFileName(`${base}.docx`);
}

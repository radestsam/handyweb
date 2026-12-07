import DOMPurify from "dompurify";
import { marked } from "marked";
import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { boldWeight, fontById, fontStack, type FontEntry, type FontRole } from "./fonts";

/*
 * Markdown to a printable page. marked turns GitHub-flavored Markdown into
 * HTML, and DOMPurify removes scripts, event handlers, styles, and forms.
 * The tool then blocks every image that is not a `data:` image, so the page
 * never asks another host for a file. The browser prints the clean HTML as
 * text, so the PDF text can be selected and Persian letters join correctly.
 */

/** The most characters of Markdown. */
export const MAX_CHARS = 500_000;
/** The largest Markdown file, in bytes. */
export const MAX_FILE_BYTES = 2_000_000;

export type PageSize = "a4" | "letter";
export type Margin = "narrow" | "normal" | "wide";
export type TextSize = "small" | "medium" | "large";
export type Direction = "auto" | "rtl" | "ltr";

export interface Options {
    pageSize: PageSize;
    margin: Margin;
    textSize: TextSize;
    direction: Direction;
    /** The font id for each role. */
    fonts: Record<FontRole, string>;
}

const PAGE_NAMES: Record<PageSize, string> = { a4: "A4", letter: "Letter" };
/** The page margin, in millimeters. */
const MARGIN_MM: Record<Margin, number> = { narrow: 12, normal: 20, wide: 28 };
/** The size of body text, in points. */
const TEXT_POINTS: Record<TextSize, number> = { small: 10, medium: 12, large: 14 };

/** Throws when the Markdown is longer than the tool allows. */
export function checkMarkdown(markdown: string): void {
    if (markdown.length > MAX_CHARS)
        throw new ToolFailure("too-large", {
            fa: "متن بیش از ۵۰۰٬۰۰۰ نویسه است.",
            en: "The text is longer than 500,000 characters.",
        });
}

/** One line of Markdown and whether it lies inside a fenced code block. */
function* scanLines(markdown: string): Generator<{ line: string; fenced: boolean }> {
    let fence: { char: string; size: number } | null = null;
    for (const line of markdown.split(/\r?\n/)) {
        const match = /^ {0,3}(`{3,}|~{3,})/.exec(line);
        if (fence === null) {
            if (match) {
                fence = { char: match[1]![0]!, size: match[1]!.length };
                yield { line, fenced: true };
                continue;
            }
            yield { line, fenced: false };
        } else {
            yield { line, fenced: true };
            if (
                match &&
                match[1]![0] === fence.char &&
                match[1]!.length >= fence.size &&
                /^ {0,3}[`~]+\s*$/.test(line)
            )
                fence = null;
        }
    }
}

const PAGE_BREAK = /^(?:<!--\s*pagebreak\s*-->|\\pagebreak)$/i;
const BREAK_HTML = '<div class="hw-md-break"></div>';

/** Turns each page break line into an empty block, outside code. */
export function preparePageBreaks(markdown: string): string {
    const lines: string[] = [];
    for (const { line, fenced } of scanLines(markdown)) {
        if (!fenced && PAGE_BREAK.test(line.trim())) lines.push("", BREAK_HTML, "");
        else lines.push(line);
    }
    return lines.join("\n");
}

/** Text of a line of Markdown without its marks. */
function stripMarks(text: string): string {
    return text
        .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
        .replace(/<[^>]+>/g, "")
        .replace(/[*_`~]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

/**
 * The title of the document. The browser uses it as the name of the PDF file.
 * It is the first level 1 heading, else the name of the opened file without
 * its extension, else "document".
 */
export function documentTitle(markdown: string, fileName?: string | null): string {
    for (const { line, fenced } of scanLines(markdown)) {
        if (fenced) continue;
        const match = /^ {0,3}#\s+(.+?)\s*#*\s*$/.exec(line);
        const title = match ? stripMarks(match[1]!) : "";
        if (title !== "") return safeFileName(title.slice(0, 100), "document");
    }
    const base = (fileName ?? "").replace(/\.(md|markdown|txt)$/i, "").trim();
    return base === "" ? "document" : safeFileName(base.slice(0, 100), "document");
}

const AUTO_DIRECTION_TAGS = new Set([
    "P",
    "LI",
    "UL",
    "OL",
    "H1",
    "H2",
    "H3",
    "H4",
    "H5",
    "H6",
    "BLOCKQUOTE",
    "TABLE",
    "DT",
    "DD",
]);

export interface Converted {
    html: string;
    /** The count of images that the tool did not load. */
    blockedImages: number;
}

/**
 * Markdown to clean HTML for the page. The result is empty on the server,
 * where DOMPurify has no DOM. Never returns HTML that is not clean.
 */
export function convertMarkdown(markdown: string, direction: Direction): Converted {
    if (!DOMPurify.isSupported) return { html: "", blockedImages: 0 };
    const raw = marked.parse(preparePageBreaks(markdown), {
        async: false,
        gfm: true,
        breaks: false,
    }) as string;
    const body = DOMPurify.sanitize(raw, {
        USE_PROFILES: { html: true },
        FORBID_TAGS: [
            "style",
            "link",
            "meta",
            "form",
            "button",
            "textarea",
            "select",
            "option",
            "iframe",
            "object",
            "embed",
            "video",
            "audio",
            "source",
            "track",
            "picture",
        ],
        FORBID_ATTR: ["style", "srcset", "ping", "formaction"],
        RETURN_DOM: true,
    });
    if (!body) return { html: "", blockedImages: 0 };
    let blockedImages = 0;
    for (const image of Array.from(body.querySelectorAll("img"))) {
        // Only an image inside the text itself may load. Nothing is fetched.
        if (/^data:image\/(?:png|jpe?g|gif|webp|svg\+xml);/i.test(image.getAttribute("src") ?? ""))
            continue;
        blockedImages++;
        const note = body.ownerDocument.createElement("span");
        note.className = "hw-md-blocked";
        note.textContent = `[${image.getAttribute("alt")?.trim() || "image"}]`;
        image.replaceWith(note);
    }
    // Keep task list boxes. Any other input is not part of a document.
    for (const input of Array.from(body.querySelectorAll("input")))
        if (input.getAttribute("type") !== "checkbox") input.remove();
        else input.setAttribute("disabled", "");
    for (const link of Array.from(body.querySelectorAll("a"))) {
        link.setAttribute("rel", "noopener noreferrer");
        link.removeAttribute("target");
    }
    for (const element of Array.from(body.querySelectorAll("*"))) {
        if (element.tagName === "PRE" || element.tagName === "CODE")
            element.setAttribute("dir", "ltr");
        else if (direction === "auto" && AUTO_DIRECTION_TAGS.has(element.tagName))
            element.setAttribute("dir", "auto");
    }
    return { html: body.innerHTML, blockedImages };
}

/**
 * The `@page` rule for the printed pages. The margin is zero on purpose: a
 * browser prints its own header (title) and footer (address) inside the page
 * margin, so a page with no margin has none. The tool makes the margin itself,
 * with `marginMm`.
 */
export function pageCss(options: Pick<Options, "pageSize">): string {
    return `@page{size:${PAGE_NAMES[options.pageSize]};margin:0}`;
}

/** The width and the height of a page, in millimeters. */
const PAGE_MM: Record<PageSize, [number, number]> = { a4: [210, 297], letter: [215.9, 279.4] };

/**
 * The custom properties of the preview sheet. The sheet has the shape of the
 * page, and its text and margins scale with its width, so lines wrap where
 * they wrap in the PDF.
 */
export function sheetVars(options: Options): Record<string, string> {
    const [width, height] = PAGE_MM[options.pageSize];
    return {
        "--hw-sheet-mm": String(width),
        "--hw-sheet-ratio": `${width} / ${height}`,
        "--hw-md-pt": String(TEXT_POINTS[options.textSize]),
        "--hw-md-margin-mm": String(MARGIN_MM[options.margin]),
    };
}

/** The margin of the printed page, in millimeters. */
export function marginMm(options: Pick<Options, "margin">): number {
    return MARGIN_MM[options.margin];
}

/** Fonts of a role. A font id that is not in the list gives the default of the role. */
function entryFor(options: Options, role: FontRole): FontEntry {
    return fontById(options.fonts[role]) ?? (fontById("vazirmatn") as FontEntry);
}

/** The CSS custom properties that the page style reads. */
export function styleVars(options: Options): Record<string, string> {
    const body = entryFor(options, "body");
    const heading = entryFor(options, "heading");
    const code = entryFor(options, "code");
    return {
        "--hw-md-body": fontStack(body),
        "--hw-md-heading": fontStack(heading),
        "--hw-md-code": fontStack(code),
        "--hw-md-size": `${TEXT_POINTS[options.textSize]}pt`,
        "--hw-md-bold": String(boldWeight(body)),
        "--hw-md-heading-weight": String(boldWeight(heading)),
        "--hw-md-margin": `${MARGIN_MM[options.margin]}mm`,
    };
}

/** The `dir` attribute of the page. With auto, each block has its own `dir`, so the page itself is left to right. */
export function pageDirection(direction: Direction): "rtl" | "ltr" {
    return direction === "auto" ? "ltr" : direction;
}

/** The distinct font entries that the options use. */
export function fontsInUse(options: Options): FontEntry[] {
    const roles: FontRole[] = ["body", "heading", "code"];
    const seen = new Map<string, FontEntry>();
    for (const role of roles) {
        const entry = entryFor(options, role);
        seen.set(entry.id, entry);
    }
    return [...seen.values()];
}

/** The CSS font shorthands that must be ready before the page prints. */
export function fontShorthands(options: Options): string[] {
    const body = entryFor(options, "body");
    const heading = entryFor(options, "heading");
    const code = entryFor(options, "code");
    return [
        `400 1em "${body.family}"`,
        `${boldWeight(body)} 1em "${body.family}"`,
        `${boldWeight(heading)} 1em "${heading.family}"`,
        `400 1em "${code.family}"`,
        // The fallback fonts, for the letters the chosen font does not draw.
        '400 1em "Estedad HW"',
        '400 1em "Noto Sans HW"',
    ];
}

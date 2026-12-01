/*
 * A small, language-neutral highlighter and the layout of a code image. The
 * highlighter knows strings, comments, numbers, and common keywords of C-like
 * languages, Python, and shells; it does not parse any language fully.
 */

export type TokenKind = "plain" | "keyword" | "string" | "comment" | "number" | "punctuation";

export interface Token {
    text: string;
    kind: TokenKind;
}

const KEYWORDS = new Set(
    (
        "abstract and as async await break case catch class const continue def default defer del do elif else " +
        "enum export extends false final finally fn for from func function go if impl import in interface is " +
        "let match module mut new nil not null of or package pass private protected pub public raise return " +
        "self static struct super switch this throw true try type typeof undefined use var void while with yield " +
        "None True False echo fi then esac done"
    ).split(" "),
);

/** Splits one line into tokens. A block comment can go on past the line; `open` says if one is open. */
export function tokenizeLine(line: string, open: boolean): { tokens: Token[]; open: boolean } {
    const tokens: Token[] = [];
    let i = 0;
    const push = (text: string, kind: TokenKind) => {
        const last = tokens[tokens.length - 1];
        if (last && last.kind === kind) last.text += text;
        else tokens.push({ text, kind });
    };
    if (open) {
        const end = line.indexOf("*/");
        if (end < 0) return { tokens: [{ text: line, kind: "comment" }], open: true };
        push(line.slice(0, end + 2), "comment");
        i = end + 2;
    }
    while (i < line.length) {
        const rest = line.slice(i);
        const char = line[i] as string;
        // Comments: // anywhere, "-- " (SQL), and # at the start or after a space (Python, shell).
        const hash = char === "#" && (i === 0 || /\s/.test(line[i - 1] as string));
        if (rest.startsWith("//") || rest.startsWith("-- ") || hash) {
            push(rest, "comment");
            break;
        }
        if (rest.startsWith("/*")) {
            const end = line.indexOf("*/", i + 2);
            if (end < 0) {
                push(rest, "comment");
                return { tokens, open: true };
            }
            push(line.slice(i, end + 2), "comment");
            i = end + 2;
            continue;
        }
        if (char === '"' || char === "'" || char === "`") {
            let j = i + 1;
            while (j < line.length && line[j] !== char) j += line[j] === "\\" ? 2 : 1;
            push(line.slice(i, Math.min(j + 1, line.length)), "string");
            i = j + 1;
            continue;
        }
        const number = /^(0x[0-9a-f]+|\d+(\.\d+)?([eE][-+]?\d+)?)\b/i.exec(rest);
        if (number && (i === 0 || !/[\w$]/.test(line[i - 1] as string))) {
            push(number[0], "number");
            i += number[0].length;
            continue;
        }
        const word = /^[A-Za-z_$][\w$]*/.exec(rest);
        if (word) {
            push(word[0], KEYWORDS.has(word[0]) ? "keyword" : "plain");
            i += word[0].length;
            continue;
        }
        push(char, /[{}()[\];,.:<>=+\-*/%!&|^~?]/.test(char) ? "punctuation" : "plain");
        i++;
    }
    return { tokens, open: false };
}

export function tokenize(code: string, tabSize = 4): Token[][] {
    let open = false;
    return code
        .replace(/\r\n?/g, "\n")
        .replace(/\t/g, " ".repeat(tabSize))
        .split("\n")
        .map((line) => {
            const result = tokenizeLine(line, open);
            open = result.open;
            return result.tokens;
        });
}

export type Theme = "dark" | "light";

export const THEMES: Record<
    Theme,
    Record<TokenKind | "background" | "lineNumber" | "frame", string>
> = {
    dark: {
        background: "#1e1e2e",
        frame: "#181825",
        plain: "#cdd6f4",
        keyword: "#cba6f7",
        string: "#a6e3a1",
        comment: "#7f849c",
        number: "#fab387",
        punctuation: "#94e2d5",
        lineNumber: "#585b70",
    },
    light: {
        background: "#ffffff",
        frame: "#eff1f5",
        plain: "#383a42",
        keyword: "#a626a4",
        string: "#50a14f",
        comment: "#8e908c",
        number: "#986801",
        punctuation: "#0184bc",
        lineNumber: "#a0a1a7",
    },
};

export interface LayoutInput {
    lines: number;
    /** The width of the longest line, in pixels, from the canvas. */
    textWidth: number;
    fontSize: number;
    padding: number;
    lineNumbers: boolean;
    /** The width of the widest line number, in pixels. */
    numberWidth: number;
    frame: boolean;
}

export interface Layout {
    width: number;
    height: number;
    /** The window box inside the outer padding. */
    box: { x: number; y: number; width: number; height: number };
    /** Where the first line of code starts. */
    codeX: number;
    codeY: number;
    lineHeight: number;
    titleBar: number;
}

/** The size of the image and where each part goes. */
export function layout(input: LayoutInput): Layout {
    const lineHeight = Math.round(input.fontSize * 1.6);
    const inner = Math.round(input.fontSize * 1.5);
    const titleBar = input.frame ? Math.round(input.fontSize * 2.4) : 0;
    const gutter = input.lineNumbers ? input.numberWidth + Math.round(input.fontSize * 1.5) : 0;
    const boxWidth = Math.ceil(inner * 2 + gutter + input.textWidth);
    const boxHeight = Math.ceil(titleBar + inner * 2 + input.lines * lineHeight);
    return {
        width: boxWidth + input.padding * 2,
        height: boxHeight + input.padding * 2,
        box: { x: input.padding, y: input.padding, width: boxWidth, height: boxHeight },
        codeX: input.padding + inner + gutter,
        codeY: input.padding + titleBar + inner,
        lineHeight,
        titleBar,
    };
}

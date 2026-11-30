/*
 * A rule-based explanation of a JavaScript regular expression. The pattern
 * is split into tokens (groups, classes, escapes, quantifiers …), and each
 * token gets a kind and its parameters. The UI turns them into sentences in
 * Persian or English. The tool does not run the pattern here.
 */

export type TokenKind =
    | "literal"
    | "any"
    | "start"
    | "end"
    | "word-boundary"
    | "not-word-boundary"
    | "escape-class"
    | "unicode-property"
    | "class"
    | "group"
    | "non-capturing"
    | "named-group"
    | "lookahead"
    | "negative-lookahead"
    | "lookbehind"
    | "negative-lookbehind"
    | "group-end"
    | "alternation"
    | "quantifier"
    | "backreference"
    | "named-backreference"
    | "control";

export interface Token {
    kind: TokenKind;
    /** The source text of the token. */
    text: string;
    /** The nesting depth of groups. */
    depth: number;
    /** For quantifiers: min, max (null for no limit), and lazy. */
    min?: number;
    max?: number | null;
    lazy?: boolean;
    /** For classes: negated, and the items as text. */
    negated?: boolean;
    items?: string[];
    /** For groups: the capture number or the name. */
    index?: number;
    name?: string;
    /** For \d, \w, \s and friends, and for \p{…}: the letter or the property. */
    code?: string;
}

const CLASS_ESCAPES = new Set(["d", "D", "w", "W", "s", "S"]);
const CONTROL: Record<string, string> = {
    n: "\\n",
    r: "\\r",
    t: "\\t",
    f: "\\f",
    v: "\\v",
    "0": "\\0",
};

export function explainRegex(pattern: string): Token[] {
    const tokens: Token[] = [];
    let depth = 0;
    let groups = 0;
    let i = 0;

    const escape = (start: number): Token => {
        const next = pattern[start + 1] ?? "";
        if (CLASS_ESCAPES.has(next))
            return { kind: "escape-class", text: `\\${next}`, depth, code: next };
        if (next === "b") return { kind: "word-boundary", text: "\\b", depth };
        if (next === "B") return { kind: "not-word-boundary", text: "\\B", depth };
        if (next === "p" || next === "P") {
            const match = /^\\[pP]\{([^}]*)\}/.exec(pattern.slice(start));
            if (match) {
                return {
                    kind: "unicode-property",
                    text: match[0],
                    depth,
                    code: match[1] as string,
                    negated: next === "P",
                };
            }
        }
        if (next === "k") {
            const match = /^\\k<([^>]+)>/.exec(pattern.slice(start));
            if (match)
                return {
                    kind: "named-backreference",
                    text: match[0],
                    depth,
                    name: match[1] as string,
                };
        }
        if (/[1-9]/.test(next)) {
            const match = /^\\(\d+)/.exec(pattern.slice(start)) as RegExpExecArray;
            return { kind: "backreference", text: match[0], depth, index: Number(match[1]) };
        }
        if (next in CONTROL) return { kind: "control", text: `\\${next}`, depth, code: next };
        const hex = /^\\(x[0-9a-fA-F]{2}|u[0-9a-fA-F]{4}|u\{[0-9a-fA-F]+\}|c[A-Za-z])/.exec(
            pattern.slice(start),
        );
        if (hex) {
            const body = hex[1] as string;
            const value =
                body[0] === "c"
                    ? String.fromCharCode(body.charCodeAt(1) % 32)
                    : String.fromCodePoint(parseInt(body.replace(/[xu{}]/g, ""), 16));
            return { kind: "literal", text: hex[0], depth, code: value };
        }
        return { kind: "literal", text: `\\${next}`, depth, code: next };
    };

    while (i < pattern.length) {
        const char = pattern[i] as string;
        if (char === "\\") {
            const token = escape(i);
            tokens.push(token);
            i += Math.max(token.text.length, 2);
            continue;
        }
        if (char === "[") {
            // A class ends at the first ] that is not escaped and not first.
            let j = i + 1;
            const negated = pattern[j] === "^";
            if (negated) j++;
            const items: string[] = [];
            while (j < pattern.length && pattern[j] !== "]") {
                let item: string;
                if (pattern[j] === "\\") {
                    item = pattern.slice(j, j + 2);
                    j += 2;
                } else {
                    item = pattern[j] as string;
                    j++;
                }
                if (pattern[j] === "-" && pattern[j + 1] !== "]" && j + 1 < pattern.length) {
                    let end: string;
                    if (pattern[j + 1] === "\\") {
                        end = pattern.slice(j + 1, j + 3);
                        j += 3;
                    } else {
                        end = pattern[j + 1] as string;
                        j += 2;
                    }
                    item = `${item}-${end}`;
                }
                items.push(item);
            }
            tokens.push({ kind: "class", text: pattern.slice(i, j + 1), depth, negated, items });
            i = j + 1;
            continue;
        }
        if (char === "(") {
            const rest = pattern.slice(i);
            const named = /^\(\?<([A-Za-z_$][\w$]*)>/.exec(rest);
            const forms: Array<[string, TokenKind]> = [
                ["(?:", "non-capturing"],
                ["(?=", "lookahead"],
                ["(?!", "negative-lookahead"],
                ["(?<=", "lookbehind"],
                ["(?<!", "negative-lookbehind"],
            ];
            const form = forms.find(([prefix]) => rest.startsWith(prefix));
            if (named) {
                groups++;
                tokens.push({
                    kind: "named-group",
                    text: named[0],
                    depth,
                    index: groups,
                    name: named[1] as string,
                });
                i += named[0].length;
            } else if (form) {
                tokens.push({ kind: form[1], text: form[0], depth });
                i += form[0].length;
            } else {
                groups++;
                tokens.push({ kind: "group", text: "(", depth, index: groups });
                i++;
            }
            depth++;
            continue;
        }
        if (char === ")") {
            depth = Math.max(depth - 1, 0);
            tokens.push({ kind: "group-end", text: ")", depth });
            i++;
            continue;
        }
        const quantifier = /^(\*|\+|\?|\{(\d+)(,(\d*))?\})(\?)?/.exec(pattern.slice(i));
        if (quantifier && tokens.length > 0) {
            const [text, base, low, comma, high, lazy] = quantifier;
            let min = 0;
            let max: number | null = null;
            if (base === "+") min = 1;
            else if (base === "?") max = 1;
            else if (base !== "*") {
                min = Number(low);
                max =
                    comma === undefined
                        ? min
                        : high === "" || high === undefined
                          ? null
                          : Number(high);
            }
            tokens.push({ kind: "quantifier", text, depth, min, max, lazy: lazy === "?" });
            i += text.length;
            continue;
        }
        if (char === "|") tokens.push({ kind: "alternation", text: "|", depth });
        else if (char === ".") tokens.push({ kind: "any", text: ".", depth });
        else if (char === "^") tokens.push({ kind: "start", text: "^", depth });
        else if (char === "$") tokens.push({ kind: "end", text: "$", depth });
        else {
            // Join plain characters into one literal token.
            const last = tokens[tokens.length - 1];
            const nextIsQuantifier =
                /^[*+?{]/.test(pattern[i + 1] ?? "") &&
                /^(\*|\+|\?|\{\d)/.test(pattern.slice(i + 1));
            if (
                last &&
                last.kind === "literal" &&
                !last.text.startsWith("\\") &&
                !nextIsQuantifier
            ) {
                last.text += char;
                last.code = last.text;
            } else {
                tokens.push({ kind: "literal", text: char, depth, code: char });
            }
        }
        i++;
    }
    return tokens;
}

export const FLAG_NAMES = ["d", "g", "i", "m", "s", "u", "v", "y"] as const;

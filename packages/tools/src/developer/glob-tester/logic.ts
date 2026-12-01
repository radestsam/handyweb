import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Glob patterns as shells and tools such as .gitignore readers, bundlers, and
 * test runners use them:
 *   *      any characters in one path segment (not /)
 *   **     any number of whole segments (a segment of its own)
 *   ?      one character, not /
 *   [abc]  one of; [!abc] or [^abc] none of; ranges as a-z
 *   {a,b}  either a or b (can nest)
 * A pattern that starts with ! excludes what it matches.
 */

export interface GlobOptions {
    /** * and ** also match names that start with a dot. */
    dot: boolean;
    caseInsensitive: boolean;
}

function fail(fa: string, en: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, "glob");
}

function escapeRegex(char: string): string {
    return /[\\^$.*+?()[\]{}|/]/.test(char) ? `\\${char}` : char;
}

/** Turns one glob (without a leading !) into a regular expression source. */
export function globToRegexSource(glob: string, options: GlobOptions): string {
    const noDot = options.dot ? "" : "(?!\\.)";
    let out = "";
    let braces = 0;
    let i = 0;
    while (i < glob.length) {
        const char = glob[i] as string;
        if (char === "\\") {
            out += escapeRegex(glob[i + 1] ?? "\\");
            i += 2;
            continue;
        }
        if (char === "*") {
            if (glob[i + 1] === "*") {
                const before = i === 0 || glob[i - 1] === "/";
                const after = i + 2 === glob.length || glob[i + 2] === "/";
                if (before && after) {
                    // "**/" matches zero or more whole segments; a final "**" matches the rest.
                    if (glob[i + 2] === "/") {
                        out += `(?:${noDot}[^/]*/)*`;
                        i += 3;
                    } else {
                        out += `(?:${noDot}[^/]*(?:/${noDot}[^/]*)*)?`;
                        i += 2;
                    }
                    continue;
                }
            }
            const segmentStart = i === 0 || glob[i - 1] === "/";
            out += `${segmentStart ? noDot : ""}[^/]*`;
            i += glob[i + 1] === "*" ? 2 : 1;
            continue;
        }
        if (char === "?") {
            const segmentStart = i === 0 || glob[i - 1] === "/";
            out += `${segmentStart ? noDot : ""}[^/]`;
            i++;
            continue;
        }
        if (char === "[") {
            const end = glob.indexOf("]", i + 2);
            if (end < 0) {
                out += "\\[";
                i++;
                continue;
            }
            let body = glob.slice(i + 1, end);
            const negated = body[0] === "!" || body[0] === "^";
            if (negated) body = body.slice(1);
            const safe = body
                .replace(/\\/g, "\\\\")
                .replace(/\]/g, "\\]")
                .replace(/\[/g, "\\[")
                .replace(/\^/g, "\\^");
            out += negated ? `[^/${safe}]` : `[${safe}]`;
            i = end + 1;
            continue;
        }
        if (char === "{") {
            braces++;
            out += "(?:";
            i++;
            continue;
        }
        if (char === "}" && braces > 0) {
            braces--;
            out += ")";
            i++;
            continue;
        }
        if (char === "," && braces > 0) {
            out += "|";
            i++;
            continue;
        }
        out += escapeRegex(char);
        i++;
    }
    if (braces > 0) throw fail("یک { بسته نشده است.", "A { is not closed.");
    return `^${out}$`;
}

export interface Rule {
    pattern: string;
    exclude: boolean;
    regex: RegExp;
}

export function compileRules(text: string, options: GlobOptions): Rule[] {
    return text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line !== "" && !line.startsWith("#"))
        .map((line) => {
            const exclude = line.startsWith("!");
            const glob = (exclude ? line.slice(1) : line).replace(/^\.\//, "");
            return {
                pattern: line,
                exclude,
                regex: new RegExp(
                    globToRegexSource(glob, options),
                    options.caseInsensitive ? "i" : "",
                ),
            };
        });
}

export interface PathResult {
    path: string;
    matched: boolean;
    /** The last rule that decided, or null when none matched. */
    rule: string | null;
}

/** Later rules win, as in .gitignore: an include, then an exclude, and so on. */
export function testPaths(paths: string, rules: readonly Rule[]): PathResult[] {
    return paths
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line !== "")
        .map((raw) => {
            const path = raw.replace(/\\/g, "/").replace(/^\.\//, "");
            let matched = false;
            let rule: string | null = null;
            for (const item of rules) {
                if (item.regex.test(path)) {
                    matched = !item.exclude;
                    rule = item.pattern;
                }
            }
            return { path: raw, matched, rule };
        });
}

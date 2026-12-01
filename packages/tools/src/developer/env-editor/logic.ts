/*
 * A reader and writer for .env files, as dotenv and Docker Compose read
 * them: KEY=value lines, an optional "export " prefix, # comments, and single,
 * double, or backtick quotes. Double-quoted values can hold escapes (\n) and
 * line breaks. The reader reports problems instead of stopping at the first.
 */

export type Item =
    | { kind: "blank" }
    | { kind: "comment"; text: string }
    | { kind: "entry"; key: string; value: string; line: number; exported: boolean };

export type IssueKind =
    "invalid-key" | "duplicate" | "no-equals" | "unclosed-quote" | "empty" | "spaces";

export interface Issue {
    kind: IssueKind;
    line: number;
    key?: string;
}

export interface ParsedEnv {
    items: Item[];
    issues: Issue[];
}

const KEY = /^[A-Za-z_][A-Za-z0-9_]*$/;

const ESCAPES: Record<string, string> = { n: "\n", r: "\r", t: "\t", '"': '"', "\\": "\\", $: "$" };

export function parseEnv(text: string): ParsedEnv {
    const lines = text
        .replace(/^\uFEFF/, "")
        .replace(/\r\n?/g, "\n")
        .split("\n");
    if (lines.length > 1 && lines[lines.length - 1] === "") lines.pop();
    const items: Item[] = [];
    const issues: Issue[] = [];
    const seen = new Map<string, number>();

    for (let i = 0; i < lines.length; i++) {
        const lineNumber = i + 1;
        const raw = lines[i] as string;
        const trimmed = raw.trim();
        if (trimmed === "") {
            items.push({ kind: "blank" });
            continue;
        }
        if (trimmed.startsWith("#")) {
            items.push({ kind: "comment", text: trimmed });
            continue;
        }
        const exported = /^export\s+/.test(trimmed);
        const body = exported ? trimmed.replace(/^export\s+/, "") : trimmed;
        const eq = body.indexOf("=");
        if (eq < 0) {
            issues.push({ kind: "no-equals", line: lineNumber });
            continue;
        }
        const key = body.slice(0, eq).trim();
        let rest = body.slice(eq + 1).replace(/^[ \t]+/, "");
        let value: string;

        const quote = rest[0];
        if (quote === '"' || quote === "'" || quote === "`") {
            // A quoted value can go on over the next lines until its closing quote.
            let buffer = rest.slice(1);
            let end = findClose(buffer, quote);
            while (end < 0 && i + 1 < lines.length) {
                i++;
                buffer += `\n${lines[i]}`;
                end = findClose(buffer, quote);
            }
            if (end < 0) {
                issues.push({ kind: "unclosed-quote", line: lineNumber, key });
                value = buffer;
            } else {
                value = buffer.slice(0, end);
            }
            if (quote === '"')
                value = value.replace(/\\(.)/g, (match, char: string) => ESCAPES[char] ?? match);
        } else {
            // An unquoted value ends at " #" (an inline comment).
            const comment = rest.search(/\s#/);
            if (comment >= 0) rest = rest.slice(0, comment);
            value = rest.trim();
            if (/\s/.test(value)) issues.push({ kind: "spaces", line: lineNumber, key });
        }

        if (!KEY.test(key)) issues.push({ kind: "invalid-key", line: lineNumber, key });
        if (value === "") issues.push({ kind: "empty", line: lineNumber, key });
        const first = seen.get(key);
        if (first !== undefined) issues.push({ kind: "duplicate", line: lineNumber, key });
        else seen.set(key, lineNumber);
        items.push({ kind: "entry", key, value, line: lineNumber, exported });
    }
    return { items, issues };
}

function findClose(text: string, quote: string): number {
    for (let i = 0; i < text.length; i++) {
        if (text[i] === "\\" && quote === '"') {
            i++;
            continue;
        }
        if (text[i] === quote) return i;
    }
    return -1;
}

const SECRET_KEY =
    /(secret|token|passw|pwd|private|credential|auth|session|salt|signing|cookie|api_?key|access_?key|_key$|^key$|dsn|database_url|connection_string|webhook)/i;

/** True when the key or the value looks like it holds a secret. */
export function isSecret(key: string, value: string): boolean {
    return SECRET_KEY.test(key) || /^[a-z][a-z0-9+.-]*:\/\/[^/\s:@]+:[^/\s@]+@/i.test(value);
}

/** A value as a .env file writes it: plain when safe, else in double quotes with escapes. */
export function quoteValue(value: string): string {
    if (value === "" || /^[A-Za-z0-9_./:@%+,=-]+$/.test(value)) return value;
    const escaped = value
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n")
        .replace(/\r/g, "\\r")
        .replace(/\t/g, "\\t");
    return `"${escaped}"`;
}

export type Output = "env" | "example" | "json";

export interface WriteOptions {
    output: Output;
    sort: boolean;
    /** Keep only the last entry of each key; the one that dotenv-style overrides use. */
    dedupe: boolean;
}

export function writeEnv(parsed: ParsedEnv, options: WriteOptions): string {
    let items = parsed.items;
    if (options.dedupe) {
        const last = new Map<string, number>();
        items.forEach((item, index) => {
            if (item.kind === "entry") last.set(item.key, index);
        });
        items = items.filter(
            (item, index) => item.kind !== "entry" || last.get(item.key) === index,
        );
    }
    const entries = items.filter(
        (item): item is Extract<Item, { kind: "entry" }> => item.kind === "entry",
    );

    if (options.output === "json") {
        const object: Record<string, string> = {};
        const ordered = options.sort
            ? [...entries].sort((a, b) => a.key.localeCompare(b.key))
            : entries;
        for (const entry of ordered) object[entry.key] = entry.value;
        return JSON.stringify(object, null, 2);
    }

    const line = (entry: Extract<Item, { kind: "entry" }>) =>
        `${entry.exported ? "export " : ""}${entry.key}=${options.output === "example" ? "" : quoteValue(entry.value)}`;
    if (options.sort) {
        return (
            [...entries]
                .sort((a, b) => a.key.localeCompare(b.key))
                .map(line)
                .join("\n") + "\n"
        );
    }
    const out = items.map((item) =>
        item.kind === "blank" ? "" : item.kind === "comment" ? item.text : line(item),
    );
    return out.join("\n") + "\n";
}

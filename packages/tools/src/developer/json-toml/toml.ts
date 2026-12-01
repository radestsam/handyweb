import { ToolFailure } from "@handyweb/core/runtime";

/*
 * A TOML 1.0 reader and writer. The reader knows comments, bare, quoted, and
 * dotted keys, the four string forms, integers (with _, 0x, 0o, 0b), floats
 * (with inf and nan), booleans, dates and times, arrays, inline tables,
 * [tables], and [[arrays of tables]], and it rejects keys that are set twice.
 * Dates and times become strings in JSON, because JSON has no date type.
 */

type Value = string | number | boolean | Value[] | Table;
interface Table {
    [key: string]: Value;
}

function fail(line: number, fa: string, en: string): ToolFailure {
    return new ToolFailure(
        "invalid-input",
        { fa: `خطا در خط ${line}: ${fa}`, en: `Error on line ${line}: ${en}` },
        "toml",
    );
}

const BARE = /^[A-Za-z0-9_-]+/;
const ESCAPES: Record<string, string> = {
    b: "\b",
    t: "\t",
    n: "\n",
    f: "\f",
    r: "\r",
    e: "\u001b",
    '"': '"',
    "\\": "\\",
};
const DATE_TIME =
    /^(\d{4}-\d{2}-\d{2}([Tt ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?([Zz]|[+-]\d{2}:\d{2})?)?|\d{2}:\d{2}(:\d{2}(\.\d+)?)?)/;

/** Tables that [[…]] or [a.b] made, and the keys set inside them, so a key cannot be set twice. */
const defined = new WeakSet<object>();
const inline = new WeakSet<object>();

class Reader {
    pos = 0;
    line = 1;
    constructor(private readonly text: string) {}

    peek(offset = 0): string {
        return this.text[this.pos + offset] ?? "";
    }

    fail(fa: string, en: string): never {
        throw fail(this.line, fa, en);
    }

    /** Skips spaces and tabs (not line breaks). */
    blank(): void {
        while (this.peek() === " " || this.peek() === "\t") this.pos++;
    }

    /** Skips spaces, line breaks, and comments. */
    space(): void {
        for (;;) {
            this.blank();
            const char = this.peek();
            if (char === "#") {
                while (this.pos < this.text.length && this.peek() !== "\n") this.pos++;
            } else if (char === "\n") {
                this.pos++;
                this.line++;
            } else if (char === "\r" && this.peek(1) === "\n") {
                this.pos += 2;
                this.line++;
            } else return;
        }
    }

    /** After a value or a header: only a comment may come before the line ends. */
    endOfLine(): void {
        this.blank();
        if (this.peek() === "#") {
            while (this.pos < this.text.length && this.peek() !== "\n") this.pos++;
        }
        if (
            this.pos < this.text.length &&
            this.peek() !== "\n" &&
            !(this.peek() === "\r" && this.peek(1) === "\n")
        ) {
            this.fail("پس از مقدار، خط باید پایان یابد.", "the line must end after the value.");
        }
    }

    key(): string[] {
        const parts: string[] = [];
        for (;;) {
            this.blank();
            const char = this.peek();
            if (char === '"') parts.push(this.basicString());
            else if (char === "'") parts.push(this.literalString());
            else {
                const match = BARE.exec(this.text.slice(this.pos));
                if (!match) this.fail("کلید لازم است.", "expected a key.");
                parts.push(match[0]);
                this.pos += match[0].length;
            }
            this.blank();
            if (this.peek() !== ".") return parts;
            this.pos++;
        }
    }

    basicString(): string {
        if (this.text.startsWith('"""', this.pos)) return this.multiBasic();
        this.pos++;
        let out = "";
        for (;;) {
            const char = this.peek();
            if (char === "" || char === "\n")
                this.fail("رشته بسته نشده است.", "a string is not closed.");
            this.pos++;
            if (char === '"') return out;
            out += char === "\\" ? this.escape() : char;
        }
    }

    escape(): string {
        const char = this.peek();
        this.pos++;
        if (char in ESCAPES) return ESCAPES[char] as string;
        if (char === "u" || char === "U") {
            const size = char === "u" ? 4 : 8;
            const hex = this.text.slice(this.pos, this.pos + size);
            if (!/^[0-9a-fA-F]+$/.test(hex) || hex.length !== size)
                this.fail("گریز یونیکد نادرست است.", "bad Unicode escape.");
            this.pos += size;
            return String.fromCodePoint(parseInt(hex, 16));
        }
        return this.fail("گریز ناشناخته.", `unknown escape \\${char}.`);
    }

    multiBasic(): string {
        this.pos += 3;
        if (this.peek() === "\n") {
            this.pos++;
            this.line++;
        } else if (this.peek() === "\r" && this.peek(1) === "\n") {
            this.pos += 2;
            this.line++;
        }
        let out = "";
        for (;;) {
            if (this.pos >= this.text.length)
                this.fail("رشته چندخطی بسته نشده است.", "a multi-line string is not closed.");
            if (this.text.startsWith('"""', this.pos)) {
                // Up to two quotes can stand right before the closing three.
                let extra = 0;
                while (this.peek(3 + extra) === '"' && extra < 2) extra++;
                out += '"'.repeat(extra);
                this.pos += 3 + extra;
                return out;
            }
            const char = this.peek();
            if (char === "\\") {
                this.pos++;
                if (/^[ \t]*\r?\n/.test(this.text.slice(this.pos))) {
                    // A line-ending backslash removes the break and the spaces after it.
                    while (/[ \t\r\n]/.test(this.peek())) {
                        if (this.peek() === "\n") this.line++;
                        this.pos++;
                    }
                } else out += this.escape();
                continue;
            }
            if (char === "\n") this.line++;
            out += char;
            this.pos++;
        }
    }

    literalString(): string {
        if (this.text.startsWith("'''", this.pos)) {
            this.pos += 3;
            if (this.peek() === "\n") {
                this.pos++;
                this.line++;
            } else if (this.peek() === "\r" && this.peek(1) === "\n") {
                this.pos += 2;
                this.line++;
            }
            const end = this.text.indexOf("'''", this.pos);
            if (end < 0)
                this.fail("رشته چندخطی بسته نشده است.", "a multi-line string is not closed.");
            let close = end;
            while (this.text[close + 3] === "'" && close - end < 2) close++;
            const out = this.text.slice(this.pos, close);
            this.line += (out.match(/\n/g) ?? []).length;
            this.pos = close + 3;
            return out;
        }
        this.pos++;
        const end = this.text.indexOf("'", this.pos);
        const newline = this.text.indexOf("\n", this.pos);
        if (end < 0 || (newline >= 0 && newline < end))
            this.fail("رشته بسته نشده است.", "a string is not closed.");
        const out = this.text.slice(this.pos, end);
        this.pos = end + 1;
        return out;
    }

    value(): Value {
        this.blank();
        const char = this.peek();
        if (char === '"') return this.basicString();
        if (char === "'") return this.literalString();
        if (char === "[") return this.array();
        if (char === "{") return this.inlineTable();
        const rest = this.text.slice(this.pos);
        if (rest.startsWith("true") && !/[\w-]/.test(rest[4] ?? "")) {
            this.pos += 4;
            return true;
        }
        if (rest.startsWith("false") && !/[\w-]/.test(rest[5] ?? "")) {
            this.pos += 5;
            return false;
        }
        const date = DATE_TIME.exec(rest);
        if (
            date &&
            (date[0].includes("-") || date[0].includes(":")) &&
            /^\d{2}[-:]|^\d{4}-/.test(rest)
        ) {
            this.pos += date[0].length;
            return date[0].replace(" ", "T");
        }
        const number =
            /^[+-]?(inf|nan)|^0x[0-9a-fA-F_]+|^0o[0-7_]+|^0b[01_]+|^[+-]?[0-9_]+(\.[0-9_]+)?([eE][+-]?[0-9_]+)?/.exec(
                rest,
            );
        if (number) {
            const raw = number[0];
            this.pos += raw.length;
            if (/(^|[^0-9a-fA-F])_|_($|[^0-9a-fA-F])|__/.test(raw))
                this.fail("_ تنها میان رقم‌ها می‌آید.", "_ may stand only between digits.");
            const clean = raw.replace(/_/g, "");
            if (/inf$/.test(clean)) return clean.startsWith("-") ? -Infinity : Infinity;
            if (/nan$/.test(clean)) return NaN;
            if (/^0[xob]/.test(clean)) return Number(clean);
            if (/^[+-]?0\d/.test(clean))
                this.fail(
                    "عدد نباید با 0 آغاز شود.",
                    "a number must not start with a leading zero.",
                );
            return Number(clean);
        }
        return this.fail("مقدار شناخته نشد.", "the value is not valid.");
    }

    array(): Value[] {
        this.pos++;
        const out: Value[] = [];
        for (;;) {
            this.space();
            if (this.peek() === "]") {
                this.pos++;
                return out;
            }
            out.push(this.value());
            this.space();
            if (this.peek() === ",") this.pos++;
            else if (this.peek() !== "]")
                this.fail("در آرایه , یا ] لازم است.", "expected , or ] in an array.");
        }
    }

    inlineTable(): Table {
        this.pos++;
        const table: Table = {};
        inline.add(table);
        this.blank();
        if (this.peek() === "}") {
            this.pos++;
            return table;
        }
        for (;;) {
            const key = this.key();
            this.blank();
            if (this.peek() !== "=") this.fail("= لازم است.", "expected =.");
            this.pos++;
            setDotted(table, key, this.value(), this.line);
            this.blank();
            if (this.peek() === ",") {
                this.pos++;
                continue;
            }
            if (this.peek() === "}") {
                this.pos++;
                return table;
            }
            this.fail("در جدول درون‌خطی , یا } لازم است.", "expected , or } in an inline table.");
        }
    }
}

function isTable(value: unknown): value is Table {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

function setDotted(root: Table, key: string[], value: Value, line: number): void {
    let table = root;
    for (const part of key.slice(0, -1)) {
        const next = table[part];
        if (next === undefined) {
            const created: Table = {};
            table[part] = created;
            table = created;
        } else if (isTable(next) && !inline.has(next)) table = next;
        else
            throw fail(
                line,
                `کلید «${part}» پیش‌تر مقدار گرفته است.`,
                `the key "${part}" already has a value.`,
            );
    }
    const last = key[key.length - 1] as string;
    if (Object.hasOwn(table, last)) {
        throw fail(
            line,
            `کلید «${key.join(".")}» دو بار آمده است.`,
            `the key "${key.join(".")}" is set twice.`,
        );
    }
    table[last] = value;
}

export function parseToml(text: string): Table {
    const reader = new Reader(text.replace(/^\uFEFF/, ""));
    const root: Table = {};
    let current = root;
    for (;;) {
        reader.space();
        if (reader.pos >= text.length) break;
        if (reader.peek() === "[") {
            const array = reader.peek(1) === "[";
            reader.pos += array ? 2 : 1;
            const key = reader.key();
            reader.blank();
            if (!text.startsWith(array ? "]]" : "]", reader.pos))
                reader.fail("سرآیند جدول بسته نشده است.", "a table header is not closed.");
            reader.pos += array ? 2 : 1;
            reader.endOfLine();
            let table = root;
            for (const part of key.slice(0, -1)) {
                let next = table[part];
                if (next === undefined) {
                    next = {};
                    table[part] = next;
                }
                if (Array.isArray(next)) next = next[next.length - 1] as Value;
                if (!isTable(next) || inline.has(next))
                    reader.fail(`«${part}» جدول نیست.`, `"${part}" is not a table.`);
                table = next as Table;
            }
            const last = key[key.length - 1] as string;
            if (array) {
                const list = table[last] ?? [];
                if (!Array.isArray(list))
                    reader.fail(
                        `«${last}» آرایه جدول نیست.`,
                        `"${last}" is not an array of tables.`,
                    );
                if (table[last] === undefined) table[last] = list;
                const item: Table = {};
                (list as Value[]).push(item);
                current = item;
            } else {
                const existing = table[last];
                if (
                    existing !== undefined &&
                    (!isTable(existing) || defined.has(existing) || inline.has(existing))
                ) {
                    reader.fail(
                        `جدول «${key.join(".")}» دو بار آمده است.`,
                        `the table "${key.join(".")}" is defined twice.`,
                    );
                }
                const made = (existing as Table | undefined) ?? {};
                table[last] = made;
                defined.add(made);
                current = made;
            }
            continue;
        }
        const key = reader.key();
        reader.blank();
        if (reader.peek() !== "=") reader.fail("= لازم است.", "expected =.");
        reader.pos++;
        const line = reader.line;
        setDotted(current, key, reader.value(), line);
        reader.endOfLine();
    }
    return root;
}

/* Writer */

function writeKey(key: string): string {
    return /^[A-Za-z0-9_-]+$/.test(key) ? key : JSON.stringify(key);
}

function writeString(value: string): string {
    return `"${value.replace(/[\\"\u0000-\u001f\u007f]/g, (char) => {
        const named: Record<string, string> = {
            "\\": "\\\\",
            '"': '\\"',
            "\b": "\\b",
            "\t": "\\t",
            "\n": "\\n",
            "\f": "\\f",
            "\r": "\\r",
        };
        return named[char] ?? `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`;
    })}"`;
}

function writeValue(value: unknown, path: string): string {
    if (value === null || value === undefined) {
        throw new ToolFailure(
            "invalid-input",
            { fa: `TOML مقدار null ندارد (${path}).`, en: `TOML has no null value (${path}).` },
            "null",
        );
    }
    if (typeof value === "string") return writeString(value);
    if (typeof value === "boolean") return String(value);
    if (typeof value === "number") {
        if (Number.isNaN(value)) return "nan";
        if (!Number.isFinite(value)) return value > 0 ? "inf" : "-inf";
        return String(value);
    }
    if (Array.isArray(value))
        return `[${value.map((item, i) => writeValue(item, `${path}[${i}]`)).join(", ")}]`;
    const entries = Object.entries(value as Record<string, unknown>);
    return entries.length === 0
        ? "{}"
        : `{ ${entries.map(([k, v]) => `${writeKey(k)} = ${writeValue(v, `${path}.${k}`)}`).join(", ")} }`;
}

const isArrayOfTables = (value: unknown): value is Record<string, unknown>[] =>
    Array.isArray(value) && value.length > 0 && value.every((item) => isTable(item));

export function writeToml(data: unknown): string {
    if (!isTable(data)) {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "ریشه TOML باید یک شیء JSON باشد.",
                en: "The root of TOML must be a JSON object.",
            },
            "root",
        );
    }
    const blocks: string[] = [];
    const walk = (table: Record<string, unknown>, path: string[], header: string | null) => {
        const lines: string[] = [];
        const nested: Array<[string, unknown]> = [];
        for (const [key, value] of Object.entries(table)) {
            if (isTable(value) || isArrayOfTables(value)) nested.push([key, value]);
            else lines.push(`${writeKey(key)} = ${writeValue(value, [...path, key].join("."))}`);
        }
        // A table with only sub-tables needs no header, but an item of an array of tables always does.
        const isItem = header?.startsWith("[[") ?? false;
        if (header !== null && (lines.length || nested.length === 0 || isItem))
            blocks.push([header, ...lines].join("\n"));
        else if (header === null && lines.length) blocks.push(lines.join("\n"));
        for (const [key, value] of nested) {
            const next = [...path, key];
            const name = next.map(writeKey).join(".");
            if (isArrayOfTables(value)) {
                for (const item of value) walk(item, next, `[[${name}]]`);
            } else {
                walk(value as Record<string, unknown>, next, `[${name}]`);
            }
        }
    };
    walk(data, [], null);
    return `${blocks.join("\n\n")}\n`;
}

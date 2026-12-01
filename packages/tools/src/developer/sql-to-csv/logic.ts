import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Reads the INSERT statements of a SQL dump and writes their rows as CSV.
 * It parses the text only: no SQL runs. Other statements (CREATE, UPDATE …)
 * are skipped. Strings may use '' or backslash escapes (MySQL dumps), and
 * N'…' and E'…' prefixes.
 */

export interface InsertTable {
    name: string;
    columns: string[];
    rows: Array<Array<string | null>>;
}

export interface ReadOptions {
    /** Read \' and \\ inside strings as escapes, as MySQL dumps write them. */
    backslash: boolean;
}

function fail(position: number, fa: string, en: string): ToolFailure {
    return new ToolFailure(
        "invalid-input",
        {
            fa: `خطا در نویسه ${position + 1}: ${fa}`,
            en: `Error at character ${position + 1}: ${en}`,
        },
        "parse",
    );
}

const BACKSLASH: Record<string, string> = {
    n: "\n",
    r: "\r",
    t: "\t",
    "0": "\u0000",
    b: "\b",
    Z: "\u001a",
};

class Reader {
    pos = 0;
    constructor(
        private readonly text: string,
        private readonly options: ReadOptions,
    ) {}

    get done(): boolean {
        this.space();
        return this.pos >= this.text.length;
    }

    peek(): string {
        return this.text[this.pos] ?? "";
    }

    /** Skips white space and comments. */
    space(): void {
        for (;;) {
            const rest = this.text.slice(this.pos, this.pos + 2);
            if (/^\s/.test(rest)) this.pos++;
            else if (rest === "--" || rest[0] === "#") {
                const end = this.text.indexOf("\n", this.pos);
                this.pos = end < 0 ? this.text.length : end + 1;
            } else if (rest === "/*") {
                const end = this.text.indexOf("*/", this.pos + 2);
                this.pos = end < 0 ? this.text.length : end + 2;
            } else return;
        }
    }

    keyword(word: string): boolean {
        this.space();
        const slice = this.text.slice(this.pos, this.pos + word.length);
        if (
            slice.toLowerCase() === word.toLowerCase() &&
            !/[\w$]/.test(this.text[this.pos + word.length] ?? "")
        ) {
            this.pos += word.length;
            return true;
        }
        return false;
    }

    expect(char: string): void {
        this.space();
        if (this.peek() !== char)
            throw fail(this.pos, `«${char}» لازم است.`, `expected "${char}".`);
        this.pos++;
    }

    /** A name: plain, "quoted", `quoted`, or [quoted], with dots for schema.table. */
    name(): string {
        this.space();
        const parts: string[] = [];
        for (;;) {
            const char = this.peek();
            const close = char === '"' ? '"' : char === "`" ? "`" : char === "[" ? "]" : "";
            if (close) {
                let value = "";
                this.pos++;
                for (;;) {
                    if (this.pos >= this.text.length)
                        throw fail(this.pos, "نام بسته نشده است.", "a quoted name is not closed.");
                    const c = this.text[this.pos] as string;
                    this.pos++;
                    if (c === close) {
                        if (this.peek() === close) {
                            value += close;
                            this.pos++;
                            continue;
                        }
                        break;
                    }
                    value += c;
                }
                parts.push(value);
            } else {
                const match = /^[\p{L}_][\p{L}\p{N}_$]*/u.exec(this.text.slice(this.pos));
                if (!match) throw fail(this.pos, "نام لازم است.", "expected a name.");
                parts.push(match[0]);
                this.pos += match[0].length;
            }
            if (this.peek() !== ".") return parts.join(".");
            this.pos++;
        }
    }

    string(): string {
        const quote = this.peek();
        this.pos++;
        let value = "";
        for (;;) {
            if (this.pos >= this.text.length)
                throw fail(this.pos, "رشته بسته نشده است.", "a string is not closed.");
            const c = this.text[this.pos] as string;
            this.pos++;
            if (c === "\\" && this.options.backslash) {
                const next = this.text[this.pos] ?? "";
                value += BACKSLASH[next] ?? next;
                this.pos++;
            } else if (c === quote) {
                if (this.peek() === quote) {
                    value += quote;
                    this.pos++;
                } else return value;
            } else value += c;
        }
    }

    /** One value of a row: a string, a number, NULL, TRUE, FALSE, or a function call kept as text. */
    value(): string | null {
        this.space();
        const char = this.peek();
        if (/^[NnEe]'/.test(this.text.slice(this.pos, this.pos + 2))) {
            this.pos++;
            return this.string();
        }
        if (char === "'" || char === '"') return this.string();
        if (this.keyword("NULL")) return null;
        if (this.keyword("TRUE")) return "true";
        if (this.keyword("FALSE")) return "false";
        const number = /^[-+]?(\d+(\.\d*)?|\.\d+)([eE][-+]?\d+)?/.exec(this.text.slice(this.pos));
        if (number) {
            this.pos += number[0].length;
            return number[0];
        }
        // Anything else (NOW(), x'00', CAST(...)) is kept as its SQL text, to the next , or ) at depth 0.
        const start = this.pos;
        let depth = 0;
        while (this.pos < this.text.length) {
            const c = this.peek();
            if (c === "'" || c === '"') {
                this.string();
                continue;
            }
            if (c === "(") depth++;
            else if (c === ")") {
                if (depth === 0) break;
                depth--;
            } else if (c === "," && depth === 0) break;
            this.pos++;
        }
        const raw = this.text.slice(start, this.pos).trim();
        if (raw === "") throw fail(this.pos, "مقدار لازم است.", "expected a value.");
        return raw;
    }

    /** Moves past the next ; that is not inside a string or a comment. */
    skipStatement(): void {
        while (this.pos < this.text.length) {
            this.space();
            const c = this.peek();
            if (c === "'" || c === '"' || c === "`") {
                if (c === "`") this.name();
                else this.string();
            } else {
                this.pos++;
                if (c === ";") return;
            }
        }
    }
}

export function readInserts(text: string, options: ReadOptions): InsertTable[] {
    const reader = new Reader(text, options);
    const tables = new Map<string, InsertTable>();
    while (!reader.done) {
        const start = reader.pos;
        const insert = reader.keyword("INSERT") || reader.keyword("REPLACE");
        if (!insert) {
            reader.pos = start;
            reader.skipStatement();
            continue;
        }
        reader.keyword("IGNORE");
        reader.keyword("INTO");
        const name = reader.name();
        let columns: string[] = [];
        reader.space();
        if (reader.peek() === "(") {
            reader.pos++;
            columns = [reader.name()];
            reader.space();
            while (reader.peek() === ",") {
                reader.pos++;
                columns.push(reader.name());
                reader.space();
            }
            reader.expect(")");
        }
        if (!reader.keyword("VALUES") && !reader.keyword("VALUE")) {
            // INSERT … SELECT and other forms hold no literal rows.
            reader.skipStatement();
            continue;
        }
        const table = tables.get(name) ?? { name, columns, rows: [] };
        if (table.columns.length === 0) table.columns = columns;
        tables.set(name, table);
        for (;;) {
            reader.expect("(");
            const row = [reader.value()];
            reader.space();
            while (reader.peek() === ",") {
                reader.pos++;
                row.push(reader.value());
                reader.space();
            }
            reader.expect(")");
            table.rows.push(row);
            reader.space();
            if (reader.peek() !== ",") break;
            reader.pos++;
        }
        reader.skipStatement();
    }
    return [...tables.values()];
}

function quote(value: string): string {
    return /[",\r\n]/.test(value) || /^\s|\s$/.test(value)
        ? `"${value.replace(/"/g, '""')}"`
        : value;
}

/** One table as CSV. NULL becomes an empty cell, or the text NULL. */
export function tableToCsv(table: InsertTable, nullText: string): string {
    const width = Math.max(table.columns.length, ...table.rows.map((row) => row.length));
    const header = Array.from({ length: width }, (_, i) => table.columns[i] ?? `column${i + 1}`);
    return [
        header.map(quote).join(","),
        ...table.rows.map((row) =>
            Array.from({ length: width }, (_, i) => {
                const value = row[i];
                return quote(value === null || value === undefined ? nullText : value);
            }).join(","),
        ),
    ].join("\r\n");
}

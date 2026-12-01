import { ToolFailure } from "@handyweb/core/runtime";
import { detectDelimiter, parseCsv } from "../json-csv/logic";

/*
 * A CSV table as a GitHub Flavored Markdown table. Pipes in cells are
 * escaped, line breaks become <br>, and the columns can be padded so the
 * Markdown source reads as a table too.
 */

export type Align = "none" | "left" | "center" | "right" | "auto";

export interface MarkdownOptions {
    align: Align;
    /** Pad cells to the width of their column. */
    pad: boolean;
    /** The first row is a header; without it, the header is empty cells. */
    header: boolean;
}

export interface MarkdownTable {
    markdown: string;
    rows: string[][];
    aligns: Array<"left" | "center" | "right" | null>;
}

const NUMBER = /^[-+]?(\d{1,3}(,\d{3})+|\d+)(\.\d+)?%?$/;

function cellText(value: string): string {
    return value
        .replace(/\|/g, "\\|")
        .replace(/\r\n|\r|\n/g, "<br>")
        .trim();
}

/** The width of a cell as monospace text: combining marks and ZWNJ take no space. */
function width(text: string): number {
    return [...text.replace(/[̀-ًͯ-ٰٟ‌‍]/g, "")].length;
}

export function csvToMarkdown(text: string, options: MarkdownOptions): MarkdownTable {
    const parsed = parseCsv(text, detectDelimiter(text)).filter((row) =>
        row.some((cell) => cell !== ""),
    );
    if (parsed.length === 0) {
        throw new ToolFailure(
            "invalid-input",
            { fa: "CSV خالی است.", en: "The CSV is empty." },
            "empty",
        );
    }
    const columns = Math.max(...parsed.map((row) => row.length));
    const rows = parsed.map((row) =>
        Array.from({ length: columns }, (_, c) => cellText(row[c] ?? "")),
    );
    const head = options.header ? (rows[0] as string[]) : Array<string>(columns).fill("");
    const body = options.header ? rows.slice(1) : rows;
    const aligns = Array.from({ length: columns }, (_, c) => {
        if (options.align === "none") return null;
        if (options.align !== "auto") return options.align;
        const values = body.map((row) => row[c] ?? "").filter((value) => value !== "");
        return values.length > 0 && values.every((value) => NUMBER.test(value)) ? "right" : "left";
    });
    const widths = Array.from({ length: columns }, (_, c) =>
        Math.max(3, ...[head, ...body].map((row) => width(row[c] ?? ""))),
    );
    const fit = (value: string, c: number) => {
        if (!options.pad) return value;
        const space = (widths[c] as number) - width(value);
        if (aligns[c] === "right") return " ".repeat(space) + value;
        if (aligns[c] === "center") {
            const left = Math.floor(space / 2);
            return " ".repeat(left) + value + " ".repeat(space - left);
        }
        return value + " ".repeat(space);
    };
    const line = (row: readonly string[]) =>
        `| ${row.map((cell, c) => fit(cell, c)).join(" | ")} |`;
    const rule = aligns.map((align, c) => {
        const size = options.pad ? (widths[c] as number) : 3;
        if (align === "center") return `:${"-".repeat(Math.max(size - 2, 1))}:`;
        if (align === "right") return `${"-".repeat(Math.max(size - 1, 2))}:`;
        if (align === "left") return `:${"-".repeat(Math.max(size - 1, 2))}`;
        return "-".repeat(size);
    });
    const markdown = [line(head), `| ${rule.join(" | ")} |`, ...body.map(line)].join("\n");
    return { markdown, rows: [head, ...body], aligns };
}

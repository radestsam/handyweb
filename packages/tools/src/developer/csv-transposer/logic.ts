import { detectDelimiter, parseCsv, type Delimiter } from "../json-csv/logic";

/*
 * Swaps the rows and the columns of a CSV table: cell (r, c) moves to
 * (c, r). Short rows count as if they had empty cells at the end.
 */

export type { Delimiter };

export interface TransposeOptions {
    delimiter: Delimiter | "auto";
    /** The delimiter of the output; "same" keeps the input delimiter. */
    output: Delimiter | "same";
}

export interface TransposeResult {
    csv: string;
    rows: number;
    columns: number;
}

function quote(value: string, delimiter: Delimiter): string {
    return /["\r\n]/.test(value) || value.includes(delimiter) || /^\s|\s$/.test(value)
        ? `"${value.replace(/"/g, '""')}"`
        : value;
}

export function transpose(rows: string[][]): string[][] {
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
    return Array.from({ length: width }, (_, c) => rows.map((row) => row[c] ?? ""));
}

export function transposeCsv(text: string, options: TransposeOptions): TransposeResult {
    const input = options.delimiter === "auto" ? detectDelimiter(text) : options.delimiter;
    const output = options.output === "same" ? input : options.output;
    const rows = transpose(parseCsv(text, input));
    return {
        csv: rows.map((row) => row.map((cell) => quote(cell, output)).join(output)).join("\r\n"),
        rows: rows.length,
        columns: rows[0]?.length ?? 0,
    };
}

import { detectDelimiter, parseCsv, type Delimiter } from "../json-csv/logic";

/*
 * CSV and TSV in both directions. A TSV cell cannot hold a tab or a line
 * break. In "strict" mode such characters become spaces; otherwise the cell
 * is quoted, as Excel and Google Sheets write it.
 */

export type Direction = "csv-to-tsv" | "tsv-to-csv";

export interface ConvertOptions {
    direction: Direction;
    /** CSV input delimiter: auto, comma, or semicolon. */
    csvDelimiter: "auto" | "," | ";";
    /** TSV output without quotes: tabs and line breaks in cells become spaces. */
    strict: boolean;
}

export interface ConvertResult {
    text: string;
    rows: number;
    /** Cells whose tabs or line breaks became spaces. */
    replaced: number;
}

function quote(value: string, delimiter: Delimiter): string {
    return /["\r\n]/.test(value) || value.includes(delimiter) || /^\s|\s$/.test(value)
        ? `"${value.replace(/"/g, '""')}"`
        : value;
}

export function convert(text: string, options: ConvertOptions): ConvertResult {
    if (options.direction === "tsv-to-csv") {
        const rows = parseCsv(text, "\t");
        return {
            text: rows.map((row) => row.map((cell) => quote(cell, ",")).join(",")).join("\r\n"),
            rows: rows.length,
            replaced: 0,
        };
    }
    const delimiter =
        options.csvDelimiter === "auto" ? detectDelimiter(text) : options.csvDelimiter;
    const rows = parseCsv(text, delimiter);
    let replaced = 0;
    const lines = rows.map((row) =>
        row
            .map((cell) => {
                if (!options.strict) return quote(cell, "\t");
                if (!/[\t\r\n]/.test(cell)) return cell;
                replaced++;
                return cell.replace(/\r\n|[\t\r\n]/g, " ");
            })
            .join("\t"),
    );
    return { text: lines.join("\r\n"), rows: rows.length, replaced };
}

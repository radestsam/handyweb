import { detectDelimiter, parseCsv, type Delimiter } from "../json-csv/logic";

/*
 * Cleaning steps for CSV data. Each step is optional, runs in a fixed order,
 * and counts what it changed, so the user can see the effect.
 */

export type { Delimiter };

export interface CleanOptions {
    delimiter: Delimiter | "auto";
    /** The first row holds the column names. It is never removed as a duplicate. */
    header: boolean;
    /** Remove spaces and tabs at the start and the end of each cell. */
    trim: boolean;
    /** Replace tabs and runs of spaces inside a cell with one space. */
    collapseSpaces: boolean;
    /** Remove rows in which every cell is empty. */
    emptyRows: boolean;
    /** Remove columns in which every cell (the header aside) is empty. */
    emptyColumns: boolean;
    /** Remove rows that repeat an earlier row. */
    duplicates: boolean;
    /** Make every row as wide as the header (or the widest row). */
    fixWidth: boolean;
    /** Write Persian and Arabic digits as 0 to 9. */
    latinDigits: boolean;
    /** Remove zero-width and control characters (but not ZWNJ, which Persian needs). */
    invisible: boolean;
}

export interface CleanReport {
    trimmed: number;
    collapsed: number;
    emptyRows: number;
    emptyColumns: number;
    duplicates: number;
    widthFixed: number;
    digits: number;
    invisible: number;
}

export interface CleanResult {
    csv: string;
    delimiter: Delimiter;
    rows: number;
    columns: number;
    report: CleanReport;
}

const PERSIAN_DIGITS = /[\u06F0-\u06F9\u0660-\u0669]/g;
// Zero-width space, word joiner, BOM, LRM/RLM and bidi controls, and C0 controls but tab and line breaks.
// ZWNJ (U+200C) and ZWJ (U+200D) stay: Persian and emoji text needs them.
const INVISIBLE =
    /[\u200B\u2060\uFEFF\u200E\u200F\u202A-\u202E\u2066-\u2069\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

function quote(value: string, delimiter: Delimiter): string {
    return /["\r\n]/.test(value) || value.includes(delimiter) || /^\s|\s$/.test(value)
        ? `"${value.replace(/"/g, '""')}"`
        : value;
}

export function cleanCsv(text: string, options: CleanOptions): CleanResult {
    const delimiter = options.delimiter === "auto" ? detectDelimiter(text) : options.delimiter;
    let rows = parseCsv(text, delimiter);
    const report: CleanReport = {
        trimmed: 0,
        collapsed: 0,
        emptyRows: 0,
        emptyColumns: 0,
        duplicates: 0,
        widthFixed: 0,
        digits: 0,
        invisible: 0,
    };

    const mapCells = (step: (cell: string) => string, key: keyof CleanReport) => {
        rows = rows.map((row) =>
            row.map((cell) => {
                const next = step(cell);
                if (next !== cell) report[key]++;
                return next;
            }),
        );
    };

    if (options.invisible) mapCells((cell) => cell.replace(INVISIBLE, ""), "invisible");
    if (options.latinDigits) {
        mapCells(
            (cell) =>
                cell.replace(PERSIAN_DIGITS, (digit) => {
                    const code = digit.charCodeAt(0);
                    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
                }),
            "digits",
        );
    }
    if (options.trim)
        mapCells((cell) => cell.replace(/^[ \t\u00A0]+|[ \t\u00A0]+$/g, ""), "trimmed");
    if (options.collapseSpaces)
        mapCells((cell) => cell.replace(/[ \t\u00A0]{2,}|\t/g, " "), "collapsed");

    if (options.emptyRows) {
        const before = rows.length;
        rows = rows.filter((row) => row.some((cell) => cell !== ""));
        report.emptyRows = before - rows.length;
    }

    if (options.fixWidth && rows.length) {
        const target = options.header
            ? (rows[0] as string[]).length
            : Math.max(...rows.map((row) => row.length));
        rows = rows.map((row) => {
            if (row.length === target) return row;
            report.widthFixed++;
            if (row.length < target)
                return [...row, ...Array<string>(target - row.length).fill("")];
            // Cut only empty cells, so no data is lost.
            const extra = row.slice(target);
            return extra.every((cell) => cell === "") ? row.slice(0, target) : row;
        });
    }

    if (options.emptyColumns && rows.length) {
        const widest = Math.max(...rows.map((row) => row.length));
        const body = options.header ? rows.slice(1) : rows;
        const keep: number[] = [];
        for (let c = 0; c < widest; c++) {
            if (body.some((row) => (row[c] ?? "") !== "")) keep.push(c);
        }
        report.emptyColumns = widest - keep.length;
        if (report.emptyColumns) rows = rows.map((row) => keep.map((c) => row[c] ?? ""));
    }

    if (options.duplicates) {
        const seen = new Set<string>();
        const before = rows.length;
        rows = rows.filter((row, index) => {
            if (options.header && index === 0) return true;
            const key = JSON.stringify(row);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });
        report.duplicates = before - rows.length;
    }

    return {
        csv: rows
            .map((row) => row.map((cell) => quote(cell, delimiter)).join(delimiter))
            .join("\r\n"),
        delimiter,
        rows: rows.length,
        columns: rows.reduce((max, row) => Math.max(max, row.length), 0),
        report,
    };
}

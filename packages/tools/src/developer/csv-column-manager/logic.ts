import { detectDelimiter, parseCsv, type Delimiter } from "../json-csv/logic";

/*
 * Column operations for CSV: keep, remove, rename, and reorder columns. The
 * plan is a list of output columns; each one names the input column that it
 * copies and the header text that it gets.
 */

export type { Delimiter };

export interface ColumnPlan {
    /** The index of the input column. */
    source: number;
    /** The new header text. Used only when the table has a header. */
    name: string;
}

export interface ReadResult {
    rows: string[][];
    delimiter: Delimiter;
    /** The name of each input column: the header cell, or "Column N". */
    names: string[];
}

export function readColumns(
    text: string,
    header: boolean,
    fallback: (n: number) => string,
): ReadResult {
    const delimiter = detectDelimiter(text);
    const rows = parseCsv(text, delimiter);
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
    const names = Array.from({ length: width }, (_, c) =>
        header ? (rows[0]?.[c] ?? "") || fallback(c + 1) : fallback(c + 1),
    );
    return { rows, delimiter, names };
}

function quote(value: string, delimiter: Delimiter): string {
    return /["\r\n]/.test(value) || value.includes(delimiter) || /^\s|\s$/.test(value)
        ? `"${value.replace(/"/g, '""')}"`
        : value;
}

/** Builds the output table from the plan, in the order of the plan. */
export function applyPlan(
    rows: string[][],
    plan: readonly ColumnPlan[],
    header: boolean,
    delimiter: Delimiter,
): string {
    return rows
        .map((row, r) =>
            plan
                .map(({ source, name }) =>
                    quote(header && r === 0 ? name : (row[source] ?? ""), delimiter),
                )
                .join(delimiter),
        )
        .join("\r\n");
}

/** Moves one item of a list by `offset` places, and keeps it inside the list. */
export function move<T>(list: readonly T[], index: number, offset: number): T[] {
    const target = Math.min(Math.max(index + offset, 0), list.length - 1);
    const out = [...list];
    const [item] = out.splice(index, 1);
    out.splice(target, 0, item as T);
    return out;
}

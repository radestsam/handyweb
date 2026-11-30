import { ToolFailure } from "@handyweb/core/runtime";
import { detectDelimiter, parseCsv, type Delimiter } from "../json-csv/logic";

/*
 * The table model of the CSV editor: rows of string cells, all of the same
 * width. Every edit returns a new table, so the UI can keep the old one.
 */

export type { Delimiter };

export type Table = string[][];

/** The most cells that the editor opens. */
export const MAX_CELLS = 2_000_000;

export interface ParseInput {
    text: string;
    delimiter: Delimiter | "auto";
}

export interface ParsedTable {
    rows: Table;
    delimiter: Delimiter;
}

/** Reads CSV and pads short rows, so every row has the same number of cells. */
export function readTable({ text, delimiter }: ParseInput): ParsedTable {
    const chosen = delimiter === "auto" ? detectDelimiter(text) : delimiter;
    const rows = parseCsv(text, chosen);
    const width = rows.reduce((max, row) => Math.max(max, row.length), 0);
    if (rows.length * width > MAX_CELLS) {
        throw new ToolFailure(
            "too-large",
            {
                fa: `جدول بیش از ${MAX_CELLS.toLocaleString("fa-IR")} خانه دارد.`,
                en: `The table has more than ${MAX_CELLS.toLocaleString("en")} cells.`,
            },
            "cells",
        );
    }
    return {
        rows: rows.map((row) =>
            row.length < width ? [...row, ...Array<string>(width - row.length).fill("")] : row,
        ),
        delimiter: chosen,
    };
}

function quote(value: string, delimiter: Delimiter): string {
    return /["\r\n]/.test(value) || value.includes(delimiter) || /^\s|\s$/.test(value)
        ? `"${value.replace(/"/g, '""')}"`
        : value;
}

/** Writes RFC 4180 CSV with CRLF line breaks. */
export function writeTable(rows: Table, delimiter: Delimiter): string {
    return rows
        .map((row) => row.map((cell) => quote(cell, delimiter)).join(delimiter))
        .join("\r\n");
}

export function width(rows: Table): number {
    return rows[0]?.length ?? 0;
}

export function setCell(rows: Table, row: number, column: number, value: string): Table {
    return rows.map((cells, r) =>
        r === row ? cells.map((cell, c) => (c === column ? value : cell)) : cells,
    );
}

export function insertRow(rows: Table, at: number): Table {
    const blank = Array<string>(Math.max(width(rows), 1)).fill("");
    return [...rows.slice(0, at), blank, ...rows.slice(at)];
}

export function deleteRow(rows: Table, at: number): Table {
    return rows.filter((_, r) => r !== at);
}

export function insertColumn(rows: Table, at: number): Table {
    if (rows.length === 0) return [[""]];
    return rows.map((cells) => [...cells.slice(0, at), "", ...cells.slice(at)]);
}

export function deleteColumn(rows: Table, at: number): Table {
    const next = rows.map((cells) => cells.filter((_, c) => c !== at));
    return width(next) === 0 ? [] : next;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

/**
 * Sorts the rows by one column. Numbers sort by value and text by the
 * natural order, so "item 2" comes before "item 10". Empty cells go last.
 * With `header`, the first row stays first.
 */
export function sortByColumn(
    rows: Table,
    column: number,
    direction: "asc" | "desc",
    header: boolean,
): Table {
    const head = header ? rows.slice(0, 1) : [];
    const body = header ? rows.slice(1) : [...rows];
    const sign = direction === "asc" ? 1 : -1;
    const numeric = (value: string) => (/^\s*-?\d+(\.\d+)?\s*$/.test(value) ? Number(value) : null);
    body.sort((a, b) => {
        const x = a[column] ?? "";
        const y = b[column] ?? "";
        if (x === "" || y === "") return x === y ? 0 : x === "" ? 1 : -1;
        const nx = numeric(x);
        const ny = numeric(y);
        if (nx !== null && ny !== null) return (nx - ny) * sign;
        return collator.compare(x, y) * sign;
    });
    return [...head, ...body];
}

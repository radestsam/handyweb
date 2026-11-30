import { ToolFailure } from "@handyweb/core/runtime";
import { detectDelimiter, parseCsv } from "../json-csv/logic";

/*
 * A pivot table from CSV: rows grouped by one column, optional columns by a
 * second one, and one value column summed, counted, averaged, or reduced to
 * its smallest or largest value. Totals are computed from the raw values, so
 * an average of a total is the average of all its rows.
 */

export type Aggregate = "count" | "sum" | "average" | "min" | "max";

export const AGGREGATES: readonly Aggregate[] = ["count", "sum", "average", "min", "max"];

export interface PivotSpec {
    rowField: number;
    /** -1 for no column field. */
    columnField: number;
    /** -1 counts rows. */
    valueField: number;
    aggregate: Aggregate;
}

export interface PivotTable {
    rowKeys: string[];
    columnKeys: string[];
    /** cells[row][column]; null where no row fell. */
    cells: Array<Array<number | null>>;
    rowTotals: Array<number | null>;
    columnTotals: Array<number | null>;
    grandTotal: number | null;
    /** Values that could not be read as numbers and were left out. */
    skipped: number;
}

export interface CsvTable {
    header: string[];
    rows: string[][];
}

export function readCsvTable(text: string): CsvTable {
    const rows = parseCsv(text, detectDelimiter(text)).filter((row) =>
        row.some((cell) => cell.trim() !== ""),
    );
    const [header, ...body] = rows;
    if (!header || body.length === 0) {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "سطر سرستون و دست‌کم یک سطر داده لازم است.",
                en: "A header row and at least one data row are needed.",
            },
            "shape",
        );
    }
    return { header: header.map((cell, i) => cell.trim() || `Column ${i + 1}`), rows: body };
}

function toNumber(text: string): number | null {
    const latin = text
        .trim()
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/,/g, "");
    return /^[-+]?(\d+(\.\d*)?|\.\d+)$/.test(latin) ? Number(latin) : null;
}

class Accumulator {
    count = 0;
    sum = 0;
    min = Infinity;
    max = -Infinity;
    add(value: number) {
        this.count++;
        this.sum += value;
        this.min = Math.min(this.min, value);
        this.max = Math.max(this.max, value);
    }
    result(aggregate: Aggregate): number | null {
        if (this.count === 0) return aggregate === "count" ? 0 : null;
        switch (aggregate) {
            case "count":
                return this.count;
            case "sum":
                return this.sum;
            case "average":
                return this.sum / this.count;
            case "min":
                return this.min;
            case "max":
                return this.max;
        }
    }
}

const collator = new Intl.Collator(undefined, { numeric: true });

export function pivot(table: CsvTable, spec: PivotSpec): PivotTable {
    const byCell = new Map<string, Accumulator>();
    const byRow = new Map<string, Accumulator>();
    const byColumn = new Map<string, Accumulator>();
    const grand = new Accumulator();
    const rowKeys = new Set<string>();
    const columnKeys = new Set<string>();
    let skipped = 0;
    const get = (map: Map<string, Accumulator>, key: string) => {
        let acc = map.get(key);
        if (!acc) {
            acc = new Accumulator();
            map.set(key, acc);
        }
        return acc;
    };
    for (const row of table.rows) {
        const rowKey = (row[spec.rowField] ?? "").trim() || "∅";
        const columnKey = spec.columnField < 0 ? "" : (row[spec.columnField] ?? "").trim() || "∅";
        rowKeys.add(rowKey);
        columnKeys.add(columnKey);
        let value: number | null = 1;
        if (spec.valueField >= 0 && spec.aggregate !== "count") {
            value = toNumber(row[spec.valueField] ?? "");
            if (value === null) {
                skipped++;
                continue;
            }
        }
        for (const acc of [
            get(byCell, `${rowKey}\u0000${columnKey}`),
            get(byRow, rowKey),
            get(byColumn, columnKey),
            grand,
        ]) {
            acc.add(value);
        }
    }
    const rows = [...rowKeys].sort(collator.compare);
    const columns = [...columnKeys].sort(collator.compare);
    return {
        rowKeys: rows,
        columnKeys: columns,
        cells: rows.map((r) =>
            columns.map((c) => byCell.get(`${r}\u0000${c}`)?.result(spec.aggregate) ?? null),
        ),
        rowTotals: rows.map((r) => byRow.get(r)?.result(spec.aggregate) ?? null),
        columnTotals: columns.map((c) => byColumn.get(c)?.result(spec.aggregate) ?? null),
        grandTotal: grand.result(spec.aggregate),
        skipped,
    };
}

function round(value: number | null): string {
    if (value === null) return "";
    return String(Math.round(value * 1e6) / 1e6);
}

function quote(value: string): string {
    return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

export function pivotToCsv(table: PivotTable, rowName: string, totalLabel: string): string {
    const lines = [
        [
            rowName,
            ...table.columnKeys.map((key) => key || totalLabel),
            ...(table.columnKeys.length > 1 ? [totalLabel] : []),
        ],
    ];
    table.rowKeys.forEach((key, r) => {
        lines.push([
            key,
            ...(table.cells[r] ?? []).map(round),
            ...(table.columnKeys.length > 1 ? [round(table.rowTotals[r] ?? null)] : []),
        ]);
    });
    if (table.rowKeys.length > 1) {
        lines.push([
            totalLabel,
            ...table.columnTotals.map(round),
            ...(table.columnKeys.length > 1 ? [round(table.grandTotal)] : []),
        ]);
    }
    return lines.map((line) => line.map(quote).join(",")).join("\r\n");
}

export interface PivotInput {
    text: string;
    spec: PivotSpec;
}

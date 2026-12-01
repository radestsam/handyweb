import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { pivot, pivotToCsv, readCsvTable } from "./logic";

const csv = `city,product,amount
Tehran,Pen,10
Tehran,Book,30
Shiraz,Pen,5
Tehran,Pen,20
Shiraz,Book,n/a`;

describe("pivot", () => {
    const table = readCsvTable(csv);

    it("sums values by row and column, with totals", () => {
        expect(
            pivot(table, { rowField: 0, columnField: 1, valueField: 2, aggregate: "sum" }),
        ).toEqual({
            rowKeys: ["Shiraz", "Tehran"],
            columnKeys: ["Book", "Pen"],
            cells: [
                [null, 5],
                [30, 30],
            ],
            rowTotals: [5, 60],
            columnTotals: [30, 35],
            grandTotal: 65,
            skipped: 1,
        });
    });

    it("counts rows without a column field", () => {
        expect(
            pivot(table, { rowField: 1, columnField: -1, valueField: -1, aggregate: "count" }),
        ).toMatchObject({
            rowKeys: ["Book", "Pen"],
            columnKeys: [""],
            cells: [[2], [3]],
            grandTotal: 5,
        });
    });

    it("averages from raw values, not from averages", () => {
        const result = pivot(table, {
            rowField: 0,
            columnField: -1,
            valueField: 2,
            aggregate: "average",
        });
        expect(result.rowTotals).toEqual([5, 20]);
        expect(result.grandTotal).toBe(16.25);
    });

    it("finds the smallest and largest value", () => {
        expect(
            pivot(table, { rowField: 0, columnField: -1, valueField: 2, aggregate: "max" }).cells,
        ).toEqual([[5], [30]]);
        expect(
            pivot(table, { rowField: 0, columnField: -1, valueField: 2, aggregate: "min" })
                .grandTotal,
        ).toBe(5);
    });
});

describe("pivotToCsv", () => {
    it("writes the table with totals", () => {
        const table = pivot(readCsvTable(csv), {
            rowField: 0,
            columnField: 1,
            valueField: 2,
            aggregate: "sum",
        });
        expect(pivotToCsv(table, "city", "Total")).toBe(
            "city,Book,Pen,Total\r\nShiraz,,5,5\r\nTehran,30,30,60\r\nTotal,30,35,65",
        );
    });
});

describe("readCsvTable", () => {
    it("rejects a table without data", () => {
        expect(() => readCsvTable("a,b")).toThrow(ToolFailure);
    });
});

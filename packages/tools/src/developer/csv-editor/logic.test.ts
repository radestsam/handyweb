import { describe, expect, it } from "vitest";
import {
    deleteColumn,
    deleteRow,
    insertColumn,
    insertRow,
    readTable,
    setCell,
    sortByColumn,
    writeTable,
} from "./logic";

describe("readTable", () => {
    it("detects the delimiter and pads short rows", () => {
        expect(readTable({ text: "a;b;c\n1;2", delimiter: "auto" })).toEqual({
            rows: [
                ["a", "b", "c"],
                ["1", "2", ""],
            ],
            delimiter: ";",
        });
    });

    it("keeps quoted line breaks and quotes", () => {
        expect(readTable({ text: 'a,"x\ny ""z"""', delimiter: "," }).rows).toEqual([
            ["a", 'x\ny "z"'],
        ]);
    });
});

describe("writeTable", () => {
    it("quotes only where needed and round-trips", () => {
        const rows = [
            ["name", "note"],
            ["سارا", 'says "hi", then\nleaves'],
            [" padded", ""],
        ];
        const csv = writeTable(rows, ",");
        expect(csv).toBe('name,note\r\nسارا,"says ""hi"", then\nleaves"\r\n" padded",');
        expect(readTable({ text: csv, delimiter: "," }).rows).toEqual(rows);
    });
});

describe("edits", () => {
    const rows = [
        ["a", "b"],
        ["1", "2"],
    ];

    it("sets a cell without changing the old table", () => {
        expect(setCell(rows, 1, 0, "x")).toEqual([
            ["a", "b"],
            ["x", "2"],
        ]);
        expect(rows[1]).toEqual(["1", "2"]);
    });

    it("inserts and deletes rows and columns", () => {
        expect(insertRow(rows, 1)).toEqual([
            ["a", "b"],
            ["", ""],
            ["1", "2"],
        ]);
        expect(deleteRow(rows, 0)).toEqual([["1", "2"]]);
        expect(insertColumn(rows, 1)).toEqual([
            ["a", "", "b"],
            ["1", "", "2"],
        ]);
        expect(deleteColumn(rows, 0)).toEqual([["b"], ["2"]]);
        expect(deleteColumn([["a"]], 0)).toEqual([]);
        expect(insertColumn([], 0)).toEqual([[""]]);
        expect(insertRow([], 0)).toEqual([[""]]);
    });
});

describe("sortByColumn", () => {
    const rows = [
        ["item", "n"],
        ["item 10", "3"],
        ["item 2", ""],
        ["Item 1", "-1.5"],
    ];

    it("sorts text in natural order and keeps the header", () => {
        expect(sortByColumn(rows, 0, "asc", true).map((r) => r[0])).toEqual([
            "item",
            "Item 1",
            "item 2",
            "item 10",
        ]);
    });

    it("sorts numbers by value with empty cells last", () => {
        expect(sortByColumn(rows, 1, "desc", true).map((r) => r[1])).toEqual([
            "n",
            "3",
            "-1.5",
            "",
        ]);
        expect(sortByColumn(rows, 1, "asc", false).map((r) => r[1])).toEqual([
            "-1.5",
            "3",
            "n",
            "",
        ]);
    });
});

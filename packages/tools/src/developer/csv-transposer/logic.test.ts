import { describe, expect, it } from "vitest";
import { transpose, transposeCsv } from "./logic";

describe("transpose", () => {
    it("swaps rows and columns and fills short rows", () => {
        expect(transpose([["a", "b", "c"], ["1"]])).toEqual([
            ["a", "1"],
            ["b", ""],
            ["c", ""],
        ]);
        expect(transpose([])).toEqual([]);
    });

    it("gives back the table when run twice on a full table", () => {
        const table = [
            ["a", "b"],
            ["1", "2"],
            ["x", "y"],
        ];
        expect(transpose(transpose(table))).toEqual(table);
    });
});

describe("transposeCsv", () => {
    it("keeps quotes and the delimiter", () => {
        expect(
            transposeCsv('name;note\nSara;"a;b"', { delimiter: "auto", output: "same" }),
        ).toEqual({
            csv: 'name;Sara\r\nnote;"a;b"',
            rows: 2,
            columns: 2,
        });
    });

    it("writes another delimiter", () => {
        expect(transposeCsv("a,b\n1,2", { delimiter: ",", output: "\t" }).csv).toBe("a\t1\r\nb\t2");
    });
});

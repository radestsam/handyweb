import { describe, expect, it } from "vitest";
import { applyPlan, move, readColumns } from "./logic";

const fallback = (n: number) => `Column ${n}`;

describe("readColumns", () => {
    it("names columns from the header, or with a fallback", () => {
        expect(readColumns("id;;name\n1;x;A", true, fallback)).toMatchObject({
            delimiter: ";",
            names: ["id", "Column 2", "name"],
        });
        expect(readColumns("1,2\n3", false, fallback).names).toEqual(["Column 1", "Column 2"]);
    });
});

describe("applyPlan", () => {
    const rows = [
        ["id", "name", "city"],
        ["1", "Sara", "Tehran, Iran"],
        ["2", "Ali"],
    ];

    it("keeps, renames, and reorders columns", () => {
        const plan = [
            { source: 2, name: "location" },
            { source: 0, name: "id" },
        ];
        expect(applyPlan(rows, plan, true, ",")).toBe('location,id\r\n"Tehran, Iran",1\r\n,2');
    });

    it("does not rename the first row without a header", () => {
        expect(applyPlan(rows, [{ source: 1, name: "x" }], false, "\t")).toBe(
            "name\r\nSara\r\nAli",
        );
    });

    it("can copy one column twice", () => {
        expect(
            applyPlan(
                [["a"], ["1"]],
                [
                    { source: 0, name: "a" },
                    { source: 0, name: "b" },
                ],
                true,
                ",",
            ),
        ).toBe("a,b\r\n1,1");
    });
});

describe("move", () => {
    it("moves an item and stays inside the list", () => {
        expect(move(["a", "b", "c"], 0, 1)).toEqual(["b", "a", "c"]);
        expect(move(["a", "b", "c"], 2, -1)).toEqual(["a", "c", "b"]);
        expect(move(["a", "b", "c"], 0, -1)).toEqual(["a", "b", "c"]);
        expect(move(["a", "b", "c"], 2, 5)).toEqual(["a", "b", "c"]);
    });
});

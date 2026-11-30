import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { emptyTable, formatMarkdownTable, parseMarkdownTable, splitRow } from "./logic";

describe("splitRow", () => {
    it("keeps escaped pipes in a cell", () => {
        expect(splitRow("| a | b \\| c | d |")).toEqual(["a", "b \\| c", "d"]);
        expect(splitRow("a|b")).toEqual(["a", "b"]);
    });
});

describe("parseMarkdownTable", () => {
    it("reads the header, the alignment, and the rows", () => {
        expect(
            parseMarkdownTable(
                "| Name | Price | Note |\n|:--|--:|:-:|\n| Pen | 2 |\n| Book | 12 | new |",
            ),
        ).toEqual({
            header: ["Name", "Price", "Note"],
            aligns: ["left", "right", "center"],
            rows: [
                ["Pen", "2", ""],
                ["Book", "12", "new"],
            ],
        });
    });

    it("rejects text without a separator line", () => {
        expect(() => parseMarkdownTable("| a | b |\n| c | d |")).toThrow(ToolFailure);
        expect(() => parseMarkdownTable("just text")).toThrow(ToolFailure);
    });
});

describe("formatMarkdownTable", () => {
    const table = parseMarkdownTable("|Name|Price|\n|:-|-:|\n|Pen|2|\n|Book a\\|b|1,200|");

    it("pads columns and keeps the alignment", () => {
        expect(formatMarkdownTable(table, true)).toBe(
            [
                "| Name      | Price |",
                "| :-------- | ----: |",
                "| Pen       |     2 |",
                "| Book a\\|b | 1,200 |",
            ].join("\n"),
        );
    });

    it("writes a compact table, and escapes new pipes and line breaks", () => {
        const edited = { ...table, rows: [["x|y", "a\nb"]] };
        expect(formatMarkdownTable(edited, false)).toBe(
            "| Name | Price |\n| :-- | --: |\n| x\\|y | a<br>b |",
        );
    });

    it("makes an empty table", () => {
        expect(formatMarkdownTable(emptyTable(2, 1), false)).toBe(
            "| Column 1 | Column 2 |\n| --- | --- |\n|  |  |",
        );
    });
});

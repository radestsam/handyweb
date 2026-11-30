import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { csvToMarkdown } from "./logic";

describe("csvToMarkdown", () => {
    it("writes a padded table with numbers on the right", () => {
        expect(
            csvToMarkdown('name,price\nPen,2\n"Book | new","1,200"', {
                align: "auto",
                pad: true,
                header: true,
            }).markdown,
        ).toBe(
            [
                "| name        | price |",
                "| :---------- | ----: |",
                "| Pen         |     2 |",
                "| Book \\| new | 1,200 |",
            ].join("\n"),
        );
    });

    it("writes a compact table without alignment", () => {
        expect(
            csvToMarkdown('a,b\n1,"x\ny"', { align: "none", pad: false, header: true }).markdown,
        ).toBe("| a | b |\n| --- | --- |\n| 1 | x<br>y |");
    });

    it("centers columns and fills short rows", () => {
        expect(
            csvToMarkdown("a,b\n1", { align: "center", pad: false, header: true }).markdown,
        ).toBe("| a | b |\n| :-: | :-: |\n| 1 |  |");
    });

    it("writes an empty header when the first row is data", () => {
        expect(csvToMarkdown("1,2", { align: "none", pad: false, header: false }).markdown).toBe(
            "|  |  |\n| --- | --- |\n| 1 | 2 |",
        );
    });

    it("pads Persian text by its visible width", () => {
        const table = csvToMarkdown("نام,شهر\nمی‌خواهم,تهران", {
            align: "left",
            pad: true,
            header: true,
        });
        expect(table.markdown.split("\n")[2]).toBe("| می‌خواهم | تهران |");
    });

    it("rejects empty input", () => {
        expect(() => csvToMarkdown("\n\n", { align: "none", pad: true, header: true })).toThrow(
            ToolFailure,
        );
    });
});

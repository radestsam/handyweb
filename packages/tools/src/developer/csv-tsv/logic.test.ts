import { describe, expect, it } from "vitest";
import { convert } from "./logic";

describe("convert", () => {
    it("turns CSV into TSV and quotes cells that need it", () => {
        expect(
            convert('name,note\nSara,"a\tb"\nAli,"x, y"', {
                direction: "csv-to-tsv",
                csvDelimiter: "auto",
                strict: false,
            }),
        ).toEqual({ text: 'name\tnote\r\nSara\t"a\tb"\r\nAli\tx, y', rows: 3, replaced: 0 });
    });

    it("replaces tabs and line breaks in strict mode", () => {
        expect(
            convert('a;b\n"1\n2";"3\t4"', {
                direction: "csv-to-tsv",
                csvDelimiter: "auto",
                strict: true,
            }),
        ).toEqual({ text: "a\tb\r\n1 2\t3 4", rows: 2, replaced: 2 });
    });

    it("turns TSV into CSV", () => {
        expect(
            convert("name\tcity\nSara\tTehran, Iran\n", {
                direction: "tsv-to-csv",
                csvDelimiter: "auto",
                strict: false,
            }).text,
        ).toBe('name,city\r\nSara,"Tehran, Iran"');
    });

    it("round-trips", () => {
        // A tab needs no quotes in CSV.
        const csv = 'a,b\r\nx\ty,"1 ""q"""';
        const tsv = convert(csv, {
            direction: "csv-to-tsv",
            csvDelimiter: ",",
            strict: false,
        }).text;
        expect(
            convert(tsv, { direction: "tsv-to-csv", csvDelimiter: "auto", strict: false }).text,
        ).toBe(csv);
    });
});

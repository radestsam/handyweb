import { describe, expect, it } from "vitest";
import { cleanCsv, type CleanOptions } from "./logic";

const none: CleanOptions = {
    delimiter: "auto",
    header: true,
    trim: false,
    collapseSpaces: false,
    emptyRows: false,
    emptyColumns: false,
    duplicates: false,
    fixWidth: false,
    latinDigits: false,
    invisible: false,
};

describe("cleanCsv", () => {
    it("changes nothing with every step off", () => {
        const text = "a,b\n 1 ,2\n\n";
        expect(cleanCsv(text, none).csv).toBe('a,b\r\n" 1 ",2\r\n');
    });

    it("trims and collapses spaces", () => {
        const result = cleanCsv("name,note\n  Sara ,a   b\tc", {
            ...none,
            trim: true,
            collapseSpaces: true,
        });
        expect(result.csv).toBe("name,note\r\nSara,a b c");
        expect(result.report).toMatchObject({ trimmed: 1, collapsed: 1 });
    });

    it("removes empty rows, empty columns, and duplicates", () => {
        const result = cleanCsv("id,empty,name\n1,,A\n,,\n1,,A\n2,,B\n", {
            ...none,
            emptyRows: true,
            emptyColumns: true,
            duplicates: true,
        });
        expect(result.csv).toBe("id,name\r\n1,A\r\n2,B");
        expect(result.report).toMatchObject({ emptyRows: 1, emptyColumns: 1, duplicates: 1 });
        expect(result).toMatchObject({ rows: 3, columns: 2 });
    });

    it("never removes the header as a duplicate", () => {
        expect(cleanCsv("a\na\nb", { ...none, duplicates: true }).csv).toBe("a\r\na\r\nb");
        expect(cleanCsv("a\na\nb", { ...none, duplicates: true, header: false }).csv).toBe(
            "a\r\nb",
        );
    });

    it("pads short rows and cuts empty extra cells, but keeps extra data", () => {
        const result = cleanCsv("a,b,c\n1\n1,2,3,,\n1,2,3,4", { ...none, fixWidth: true });
        expect(result.csv).toBe("a,b,c\r\n1,,\r\n1,2,3\r\n1,2,3,4");
        expect(result.report.widthFixed).toBe(3);
    });

    it("writes Persian and Arabic digits as Latin digits", () => {
        const result = cleanCsv("n\n۱۲۳\n٤٥", { ...none, latinDigits: true });
        expect(result.csv).toBe("n\r\n123\r\n45");
        expect(result.report.digits).toBe(2);
    });

    it("removes invisible characters but keeps ZWNJ", () => {
        const result = cleanCsv("a\n\u200Bمی\u200Cخواهم\u200F", { ...none, invisible: true });
        expect(result.csv).toBe("a\r\nمی\u200Cخواهم");
        expect(result.report.invisible).toBe(1);
    });

    it("keeps the detected delimiter", () => {
        expect(cleanCsv("a;b\n 1;2", { ...none, trim: true })).toMatchObject({
            csv: "a;b\r\n1;2",
            delimiter: ";",
        });
    });
});

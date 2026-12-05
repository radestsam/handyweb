import { strFromU8, strToU8, unzipSync, zipSync } from "fflate";
import { describe, expect, it } from "vitest";
import {
    buildXlsx,
    cleanSheetName,
    columnIndex,
    columnName,
    csvToXlsx,
    decodeXml,
    isPlainNumber,
    readSharedStrings,
    readWorkbook,
    serialToText,
    sheetToCsv,
    type ToXlsxOptions,
} from "./logic";

const options: ToXlsxOptions = {
    delimiter: "auto",
    sheetName: "Data",
    detectNumbers: true,
    header: true,
    rightToLeft: false,
};

/** Builds a workbook by hand, to test files that other programs write. */
function workbook(parts: Record<string, string>): Uint8Array {
    const files: Record<string, Uint8Array> = {};
    for (const [name, text] of Object.entries(parts)) files[name] = strToU8(text);
    return zipSync(files);
}

const WORKBOOK = (extra = "") =>
    `<workbook xmlns="x" xmlns:r="r">${extra}<sheets><sheet name="One" sheetId="1" r:id="rId1"/><sheet name="Two" sheetId="2" r:id="rId2"/></sheets></workbook>`;
const RELS = `<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Target="/xl/worksheets/sheet2.xml"/></Relationships>`;

describe("columns", () => {
    it("names and reads columns", () => {
        expect([0, 25, 26, 27, 701, 702].map(columnName)).toEqual([
            "A",
            "Z",
            "AA",
            "AB",
            "ZZ",
            "AAA",
        ]);
        expect(["A1", "Z9", "AA10", "ab3"].map(columnIndex)).toEqual([0, 25, 26, 27]);
    });
});

describe("isPlainNumber", () => {
    it("keeps leading zeros, long ids, and odd forms as text", () => {
        expect(["0", "42", "-7", "3.5", "0.25"].map(isPlainNumber)).toEqual([
            true,
            true,
            true,
            true,
            true,
        ]);
        expect(
            ["007", "-0", "1e5", "1,5", "123456789012345678", "+5", ".5", "5."].map(isPlainNumber),
        ).toEqual([false, false, false, false, false, false, false, false]);
        expect(isPlainNumber("123456789012345")).toBe(true);
    });
});

describe("cleanSheetName", () => {
    it("removes the characters that Excel refuses and cuts to 31", () => {
        expect(cleanSheetName("a/b:c*d?e[f]g\\h")).toBe("a_b_c_d_e_f_g_h");
        expect(cleanSheetName("x".repeat(40))).toHaveLength(31);
        expect(cleanSheetName("  ")).toBe("Sheet1");
        expect(cleanSheetName("'quoted'")).toBe("quoted");
    });
});

describe("csvToXlsx and readWorkbook", () => {
    it("round-trips text, numbers, and Persian", async () => {
        const csv = 'name,age,city\nسارا,30,"Tehran, IR"\nAli,007,"line\nbreak"\n';
        const out = await csvToXlsx({ ...options, text: csv });
        expect(out).toMatchObject({ rows: 3, columns: 3, truncated: 0 });
        const book = await readWorkbook(out.bytes);
        expect(book.sheets.map((sheet) => sheet.name)).toEqual(["Data"]);
        expect(book.sheets[0]?.rows).toEqual([
            ["name", "age", "city"],
            ["سارا", "30", "Tehran, IR"],
            ["Ali", "007", "line\nbreak"],
        ]);
    });

    it("stores numbers as numbers only when asked", async () => {
        const sheet = async (detect: boolean) =>
            strFromU8(
                unzipSync(
                    (await csvToXlsx({ ...options, detectNumbers: detect, text: "a\n5" })).bytes,
                )["xl/worksheets/sheet1.xml"] as Uint8Array,
            );
        expect(await sheet(true)).toContain('<c r="A2"><v>5</v></c>');
        expect(await sheet(false)).toContain('<c r="A2" t="inlineStr">');
    });

    it("writes a bold frozen header and a right-to-left view", async () => {
        const files = unzipSync(
            (await csvToXlsx({ ...options, rightToLeft: true, text: "a,b\n1,2" })).bytes,
        );
        const sheet = strFromU8(files["xl/worksheets/sheet1.xml"] as Uint8Array);
        expect(sheet).toContain('rightToLeft="1"');
        expect(sheet).toContain('state="frozen"');
        expect(sheet).toContain('<c r="A1" s="1" t="inlineStr">');
        expect(strFromU8(files["xl/workbook.xml"] as Uint8Array)).toContain('name="Data"');
    });

    it("writes the same bytes for the same input", async () => {
        const a = await csvToXlsx({ ...options, text: "a,b\n1,2" });
        const b = await csvToXlsx({ ...options, text: "a,b\n1,2" });
        expect(Array.from(a.bytes)).toEqual(Array.from(b.bytes));
    });

    it("keeps a formula-like cell as text and escapes XML", async () => {
        const out = await csvToXlsx({ ...options, text: 'a\n"=1+1"\n"<b>&""x"""\n' });
        const sheet = strFromU8(unzipSync(out.bytes)["xl/worksheets/sheet1.xml"] as Uint8Array);
        expect(sheet).not.toContain("<f>");
        expect(sheet).toContain("&lt;b&gt;&amp;&quot;x&quot;");
        const rows = (await readWorkbook(out.bytes)).sheets[0]?.rows;
        expect(rows?.[1]).toEqual(["=1+1"]);
        expect(rows?.[2]).toEqual(['<b>&"x"']);
    });

    it("drops control characters that XML does not allow", async () => {
        const out = await csvToXlsx({ ...options, text: "a\nx\u0001y\n" });
        expect((await readWorkbook(out.bytes)).sheets[0]?.rows[1]).toEqual(["xy"]);
    });

    it("cuts a cell longer than 32,767 characters and counts it", async () => {
        const rows = await buildXlsx([["x".repeat(40_000)]], options);
        expect(rows.truncated).toBe(1);
    });

    it("rejects an empty table and a table above the Excel limits", async () => {
        await expect(csvToXlsx({ ...options, text: "" })).rejects.toThrow();
        await expect(buildXlsx([Array<string>(16_385).fill("a")], options)).rejects.toThrow();
    });
});

describe("readWorkbook on files from other programs", () => {
    it("reads shared strings, rich text, booleans, errors, and gaps", async () => {
        const zip = workbook({
            "xl/workbook.xml": WORKBOOK(),
            "xl/_rels/workbook.xml.rels": RELS,
            "xl/sharedStrings.xml":
                "<sst><si><t>plain</t></si><si><r><t>ri</t></r><r><t>ch</t></r><rPh><t>IGNORED</t></rPh></si><si><t>a&amp;b_x000D_</t></si></sst>",
            "xl/worksheets/sheet1.xml":
                '<worksheet><sheetData><row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row><row r="3"><c r="A3" t="b"><v>1</v></c><c r="B3" t="e"><v>#DIV/0!</v></c><c r="D3" t="s"><v>2</v></c></row></sheetData></worksheet>',
            "xl/worksheets/sheet2.xml":
                '<worksheet><sheetData><row><c t="inlineStr"><is><t>in</t><rPh><t>no</t></rPh></is></c><c t="str"><f>A1</f><v>cached</v></c></row></sheetData></worksheet>',
        });
        const book = await readWorkbook(zip);
        expect(book.sheets[0]).toEqual({
            name: "One",
            rows: [
                ["plain", "", "rich", ""],
                ["", "", "", ""],
                ["TRUE", "#DIV/0!", "", "a&b\r"],
            ],
        });
        expect(book.sheets[1]?.rows).toEqual([["in", "cached"]]);
    });

    it("turns date formats into ISO dates and cleans number noise", async () => {
        const zip = workbook({
            "xl/workbook.xml": WORKBOOK(),
            "xl/_rels/workbook.xml.rels": RELS,
            "xl/styles.xml":
                '<styleSheet><numFmts count="1"><numFmt numFmtId="164" formatCode="yyyy\\-mm\\-dd hh:mm"/></numFmts><cellXfs count="3"><xf numFmtId="0"/><xf numFmtId="14"/><xf numFmtId="164"/></cellXfs></styleSheet>',
            "xl/worksheets/sheet1.xml":
                '<worksheet><sheetData><row r="1"><c r="A1" s="1"><v>45992</v></c><c r="B1" s="2"><v>45992.5</v></c><c r="C1" s="0"><v>45992</v></c><c r="D1"><v>0.30000000000000004</v></c><c r="E1" s="1"><v>0.25</v></c></row></sheetData></worksheet>',
            "xl/worksheets/sheet2.xml": "<worksheet><sheetData/></worksheet>",
        });
        const row = (await readWorkbook(zip)).sheets[0]?.rows[0];
        expect(row).toEqual(["2025-12-01", "2025-12-01 12:00:00", "45992", "0.3", "06:00:00"]);
    });

    it("reads the 1904 date system", () => {
        expect(serialToText(0, true)).toBe("1904-01-01");
        expect(serialToText(1, false)).toBe("1900-01-01");
        expect(serialToText(59, false)).toBe("1900-02-28");
        expect(serialToText(45658, false)).toBe("2025-01-01");
        expect(serialToText(61, false)).toBe("1900-03-01");
    });

    it("rejects a file that is not a workbook, an old .xls file, and a ZIP without a workbook", async () => {
        await expect(
            readWorkbook(new Uint8Array([1, 2, 3, 4, 5, 6, 7, 8, 9])),
        ).rejects.toMatchObject({
            code: "invalid-input",
        });
        const ole = new Uint8Array(16);
        ole.set([0xd0, 0xcf, 0x11, 0xe0], 0);
        await expect(readWorkbook(ole)).rejects.toMatchObject({ code: "unsupported" });
        await expect(readWorkbook(workbook({ "a.txt": "x" }))).rejects.toMatchObject({
            code: "invalid-input",
        });
    });
});

describe("helpers", () => {
    it("decodes entities and Excel escapes", () => {
        expect(decodeXml("a&amp;b &#65; &#x42; &lt;&gt;&quot;&apos; _x0009_")).toBe(
            "a&b A B <>\"' \t",
        );
        expect(readSharedStrings("<sst><si><t>a</t></si><si/></sst>")).toEqual(["a", ""]);
    });

    it("writes CSV with an optional byte order mark", () => {
        expect(sheetToCsv([["a", "b,c"]], { delimiter: ",", bom: false })).toBe('a,"b,c"');
        expect(sheetToCsv([["سارا"]], { delimiter: ";", bom: true })).toBe("﻿سارا");
        expect(sheetToCsv([], { delimiter: ",", bom: true })).toBe("");
    });
});

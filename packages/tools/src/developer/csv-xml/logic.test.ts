// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { csvToXml, xmlToCsv } from "./logic";

describe("csvToXml", () => {
    it("writes one element per row and per column", () => {
        expect(
            csvToXml("name,first name,1st,name\nSara & Co,S,,x", { root: "people", row: "person" }),
        ).toBe(`<?xml version="1.0" encoding="UTF-8"?>
<people>
  <person>
    <name>Sara &amp; Co</name>
    <first_name>S</first_name>
    <_1st/>
    <name_2>x</name_2>
  </person>
</people>
`);
    });

    it("uses default names and rejects an empty table", () => {
        expect(csvToXml("a\n", { root: "", row: "" })).toBe(
            '<?xml version="1.0" encoding="UTF-8"?>\n<rows>\n</rows>\n',
        );
        expect(() => csvToXml("", { root: "r", row: "x" })).toThrow(ToolFailure);
    });
});

describe("xmlToCsv", () => {
    it("reads the most common child of the root as rows", () => {
        const result = xmlToCsv(`<shop>
  <meta>x</meta>
  <item id="1"><name>Pen</name><price currency="IRR">20000</price></item>
  <item id="2"><name>Book, used</name><tag>a</tag><tag>b</tag></item>
</shop>`);
        expect(result).toMatchObject({ rows: 2, rowName: "item", flattened: false });
        expect(result.csv).toBe(
            '@id,name,price@currency,price,tag\r\n1,Pen,IRR,20000,\r\n2,"Book, used",,,a; b',
        );
    });

    it("flattens nested elements and says so", () => {
        const result = xmlToCsv("<a><r><x><y>1</y><z>2</z></x></r><r><x>3</x></r></a>");
        expect(result.flattened).toBe(true);
        expect(result.csv).toBe("x\r\n12\r\n3");
    });

    it("reads rows with text only", () => {
        expect(xmlToCsv("<list><li>one</li><li>two</li></list>").csv).toBe("li\r\none\r\ntwo");
    });

    it("rejects bad XML and a root without children", () => {
        expect(() => xmlToCsv("<a>")).toThrow(ToolFailure);
        expect(() => xmlToCsv("<a>text</a>")).toThrow(ToolFailure);
    });
});

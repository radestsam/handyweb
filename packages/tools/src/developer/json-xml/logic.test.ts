// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { jsonToXml, xmlName, xmlToJson } from "./logic";

const xmlOptions = { root: "root", indent: 2 };
const jsonOptions = { types: false, indent: 2 };

describe("xmlName", () => {
    it("makes valid element names", () => {
        expect(xmlName("user name")).toBe("user_name");
        expect(xmlName("1st")).toBe("_1st");
        expect(xmlName("xmlData")).toBe("_xmlData");
        expect(xmlName("نام")).toBe("نام");
    });
});

describe("jsonToXml", () => {
    it("writes elements, attributes, text, and repeated elements", () => {
        const json = JSON.stringify({
            library: {
                "@city": "Tehran & Shiraz",
                book: [
                    { "@id": 1, title: "<Shahnameh>", year: 1010 },
                    { "@id": 2, title: "Golestan", note: null },
                ],
            },
        });
        expect(jsonToXml(json, xmlOptions)).toBe(`<?xml version="1.0" encoding="UTF-8"?>
<library city="Tehran &amp; Shiraz">
  <book id="1">
    <title>&lt;Shahnameh&gt;</title>
    <year>1010</year>
  </book>
  <book id="2">
    <title>Golestan</title>
    <note/>
  </book>
</library>
`);
    });

    it("wraps arrays and objects with many keys in the root", () => {
        expect(jsonToXml("[1,2]", { root: "list", indent: 0 })).toBe(
            '<?xml version="1.0" encoding="UTF-8"?>\n<list><item>1</item><item>2</item></list>\n',
        );
        expect(jsonToXml('{"a":1,"b":2}', { root: "", indent: 0 })).toContain(
            "<root><a>1</a><b>2</b></root>",
        );
    });

    it("rejects invalid JSON", () => {
        expect(() => jsonToXml("{", xmlOptions)).toThrow(ToolFailure);
    });
});

describe("xmlToJson", () => {
    it("reads attributes, text, repeated elements, and CDATA", () => {
        const xml = `<library city="Tehran"><book id="1"><title>A</title></book><book id="2"><title><![CDATA[<B>]]></title></book><note lang="fa">سلام</note></library>`;
        expect(JSON.parse(xmlToJson(xml, jsonOptions))).toEqual({
            library: {
                "@city": "Tehran",
                book: [
                    { "@id": "1", title: "A" },
                    { "@id": "2", title: "<B>" },
                ],
                note: { "@lang": "fa", "#text": "سلام" },
            },
        });
    });

    it("reads numbers and booleans when asked", () => {
        expect(
            JSON.parse(
                xmlToJson("<a><n>12</n><b>true</b><z>007</z></a>", { types: true, indent: 0 }),
            ),
        ).toEqual({
            a: { n: 12, b: true, z: "007" },
        });
    });

    it("keeps __proto__ as a plain key", () => {
        expect(xmlToJson("<a><__proto__>x</__proto__></a>", { types: false, indent: 0 })).toBe(
            '{"a":{"__proto__":"x"}}',
        );
    });

    it("round-trips JSON through XML", () => {
        const json = { order: { "@id": "7", item: ["a", "b"], total: "12" } };
        expect(
            JSON.parse(xmlToJson(jsonToXml(JSON.stringify(json), xmlOptions), jsonOptions)),
        ).toEqual(json);
    });

    it("rejects XML that is not well-formed", () => {
        expect(() => xmlToJson("<a><b></a>", jsonOptions)).toThrow(ToolFailure);
    });
});

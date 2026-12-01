// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { evaluateXPath, namespaces, parseXml, resultText } from "./logic";

const xml = `<library>
  <book id="1" lang="fa"><title>شاهنامه</title><price>20</price></book>
  <book id="2" lang="en"><title>Golestan</title><price>12.5</price></book>
  <!-- note -->
</library>`;

describe("evaluateXPath", () => {
    it("selects elements with paths and their XML", () => {
        const value = evaluateXPath(xml, "//book[@lang='en']/title");
        expect(value).toEqual({
            kind: "nodes",
            nodes: [
                {
                    type: "element",
                    path: "/library/book[2]/title",
                    text: "<title>Golestan</title>",
                },
            ],
        });
    });

    it("selects attributes, text, and comments", () => {
        const ids = evaluateXPath(xml, "//book/@id");
        expect(ids.kind === "nodes" && ids.nodes.map((n) => [n.type, n.path, n.text])).toEqual([
            ["attribute", "/library/book[1]/@id", "1"],
            ["attribute", "/library/book[2]/@id", "2"],
        ]);
        const text = evaluateXPath(xml, "//book[1]/title/text()");
        expect(resultText(text)).toBe("شاهنامه");
        const comment = evaluateXPath(xml, "//comment()");
        expect(comment.kind === "nodes" && comment.nodes[0]?.type).toBe("comment");
    });

    it("returns numbers, strings, and booleans", () => {
        expect(evaluateXPath(xml, "sum(//price)")).toEqual({ kind: "number", value: 32.5 });
        expect(evaluateXPath(xml, "count(//book)")).toEqual({ kind: "number", value: 2 });
        expect(evaluateXPath(xml, "string(//book[2]/title)")).toEqual({
            kind: "string",
            value: "Golestan",
        });
        expect(evaluateXPath(xml, "//price > 15")).toEqual({ kind: "boolean", value: true });
    });

    // jsdom has no namespace support in XPath, so the browser test (tests/e2e/xpath.spec.ts) runs prefixed queries.
    it("collects the namespace prefixes of the document", () => {
        const doc = parseXml(
            `<feed xmlns="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><media:a xmlns:x="urn:x"/></feed>`,
        );
        expect(namespaces(doc, "d")).toEqual({
            d: "http://www.w3.org/2005/Atom",
            media: "http://search.yahoo.com/mrss/",
            x: "urn:x",
        });
    });

    it("rejects bad XML and bad expressions", () => {
        expect(() => evaluateXPath("<a>", "/a")).toThrow(ToolFailure);
        expect(() => evaluateXPath(xml, "//book[")).toThrow(ToolFailure);
    });
});

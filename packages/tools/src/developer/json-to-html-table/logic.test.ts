// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { columnsOf, escapeHtml, jsonToHtmlTable } from "./logic";

const flat = { nested: false, style: false, indent: 0 };

describe("helpers", () => {
    it("escape HTML and find columns", () => {
        expect(escapeHtml(`<a href="x">&</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
        expect(columnsOf([{ a: 1 }, { b: 2, a: 3 }])).toEqual(["a", "b"]);
        expect(columnsOf([1, { a: 1 }])).toBeNull();
    });
});

describe("jsonToHtmlTable", () => {
    it("writes rows and columns for an array of objects", () => {
        expect(
            jsonToHtmlTable('[{"name":"<b>Sara</b>","age":31},{"name":"Ali","city":null}]', flat),
        ).toBe(
            "<table><thead><tr><th>name</th><th>age</th><th>city</th></tr></thead>" +
                "<tbody><tr><td>&lt;b&gt;Sara&lt;/b&gt;</td><td>31</td><td></td></tr>" +
                "<tr><td>Ali</td><td></td><td></td></tr></tbody></table>",
        );
    });

    it("writes a key and value table for one object, with nested values as JSON", () => {
        expect(jsonToHtmlTable('{"a":1,"b":{"c":[1,2]}}', flat)).toBe(
            '<table><tbody><tr><th scope="row">a</th><td>1</td></tr>' +
                '<tr><th scope="row">b</th><td><code>{&quot;c&quot;:[1,2]}</code></td></tr></tbody></table>',
        );
    });

    it("writes nested tables, and the HTML parses to the same structure", () => {
        const html = jsonToHtmlTable('{"user":{"tags":["x","y"]}}', {
            nested: true,
            style: true,
            indent: 2,
        });
        const doc = new DOMParser().parseFromString(html, "text/html");
        expect(doc.querySelectorAll("table")).toHaveLength(3);
        expect(doc.querySelector("style")?.textContent).toContain("border-collapse");
        expect(
            [...doc.querySelectorAll("table table table td")].map((td) => td.textContent),
        ).toEqual(["x", "y"]);
    });

    it("rejects invalid JSON", () => {
        expect(() => jsonToHtmlTable("{", flat)).toThrow(ToolFailure);
    });
});

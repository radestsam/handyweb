import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { parseQuery, runQuery } from "./logic";

// The example document of RFC 9535, section 1.5.
const store = JSON.stringify({
    store: {
        book: [
            {
                category: "reference",
                author: "Nigel Rees",
                title: "Sayings of the Century",
                price: 8.95,
            },
            { category: "fiction", author: "Evelyn Waugh", title: "Sword of Honour", price: 12.99 },
            {
                category: "fiction",
                author: "Herman Melville",
                title: "Moby Dick",
                isbn: "0-553-21311-3",
                price: 8.99,
            },
            {
                category: "fiction",
                author: "J. R. R. Tolkien",
                title: "The Lord of the Rings",
                isbn: "0-395-19395-8",
                price: 22.99,
            },
        ],
        bicycle: { color: "red", price: 399 },
    },
});

const values = (query: string, json = store) => runQuery(json, query).map((m) => m.value);
const paths = (query: string, json = store) => runQuery(json, query).map((m) => m.path);

describe("runQuery: the RFC 9535 examples", () => {
    it("selects names, wildcards, and descendants", () => {
        expect(values("$.store.book[*].author")).toEqual([
            "Nigel Rees",
            "Evelyn Waugh",
            "Herman Melville",
            "J. R. R. Tolkien",
        ]);
        expect(values("$..author")).toHaveLength(4);
        expect(paths("$.store.*")).toEqual(["$['store']['book']", "$['store']['bicycle']"]);
        expect(values("$.store..price")).toEqual([8.95, 12.99, 8.99, 22.99, 399]);
    });

    it("selects indexes, slices, and unions", () => {
        expect(paths("$..book[2]")).toEqual(["$['store']['book'][2]"]);
        expect(values("$..book[2].author")).toEqual(["Herman Melville"]);
        expect(values("$..book[-1].title")).toEqual(["The Lord of the Rings"]);
        expect(paths("$..book[0,1]")).toEqual(["$['store']['book'][0]", "$['store']['book'][1]"]);
        expect(paths("$..book[:2]")).toEqual(["$['store']['book'][0]", "$['store']['book'][1]"]);
        expect(values("$..book[::-1].price")).toEqual([22.99, 8.99, 12.99, 8.95]);
    });

    it("filters with existence tests and comparisons", () => {
        expect(values("$..book[?@.isbn].title")).toEqual(["Moby Dick", "The Lord of the Rings"]);
        expect(values("$..book[?@.price<10].title")).toEqual([
            "Sayings of the Century",
            "Moby Dick",
        ]);
        expect(values("$..book[?(@.price > 10 && @.category == 'fiction')].price")).toEqual([
            12.99, 22.99,
        ]);
        expect(values("$..book[?!@.isbn].author")).toEqual(["Nigel Rees", "Evelyn Waugh"]);
        expect(values("$..book[?@.price == $.store.bicycle.price]")).toEqual([]);
    });

    it("runs the functions", () => {
        expect(values("$..book[?length(@.title) > 15].price")).toEqual([8.95, 22.99]);
        expect(values("$.store[?count(@.*) > 2]")).toHaveLength(1);
        expect(values('$..book[?match(@.author, "J.*")].author')).toEqual(["J. R. R. Tolkien"]);
        expect(values('$..book[?search(@.title, "of")].title')).toEqual([
            "Sayings of the Century",
            "Sword of Honour",
            "The Lord of the Rings",
        ]);
        expect(values("$..book[?value(@.price) == 8.99].title")).toEqual(["Moby Dick"]);
    });
});

describe("runQuery: details", () => {
    it("quotes names in normalized paths", () => {
        expect(paths(`$["a b"]['it\\'s']`, JSON.stringify({ "a b": { "it's": 1 } }))).toEqual([
            "$['a b']['it\\'s']",
        ]);
    });

    it("compares arrays and objects by value", () => {
        const json = JSON.stringify([{ a: [1, 2] }, { a: [1, 3] }, { a: { x: 1 } }]);
        expect(values("$[?@.a == $[0].a]", json)).toEqual([{ a: [1, 2] }]);
    });

    it("treats a missing value as Nothing", () => {
        const json = JSON.stringify([{ a: null }, {}]);
        expect(values("$[?@.a == null]", json)).toEqual([{ a: null }]);
        expect(values("$[?@.b == @.c]", json)).toEqual([{ a: null }, {}]);
    });

    it("handles negative steps and empty results", () => {
        expect(values("$[5:1:-2]", "[0,1,2,3,4,5,6]")).toEqual([5, 3]);
        expect(values("$[0:3:0]", "[0,1,2]")).toEqual([]);
        expect(values("$.missing", "{}")).toEqual([]);
        expect(values("$[0]", "{}")).toEqual([]);
    });

    it("selects names in Persian with dot notation", () => {
        expect(values("$.نام", '{"نام":"سارا"}')).toEqual(["سارا"]);
    });
});

describe("parseQuery: errors", () => {
    it.each([
        "store",
        "$.",
        "$[",
        "$['a]",
        "$[?@.a ==]",
        "$[?foo(@)]",
        "$[?length(@, 1)]",
        "$.a b",
        "$[?1]",
        "$[?@.a == [1, 2]]",
    ])("rejects %s", (query) => {
        expect(() => parseQuery(query)).toThrow(ToolFailure);
    });

    it("rejects invalid JSON", () => {
        expect(() => runQuery("{", "$")).toThrow(ToolFailure);
    });
});

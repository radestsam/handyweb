import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { containerPaths, jsPath, jsonPath, kindOf, parseJson, preview, stats } from "./logic";

describe("kindOf", () => {
    it("names every JSON kind", () => {
        expect([{}, [], "a", 1, true, null].map(kindOf)).toEqual([
            "object",
            "array",
            "string",
            "number",
            "boolean",
            "null",
        ]);
    });
});

describe("paths", () => {
    it("writes JSONPath with quotes only where needed", () => {
        expect(jsonPath([])).toBe("$");
        expect(jsonPath(["users", 0, "name"])).toBe("$.users[0].name");
        expect(jsonPath(["first name", "it's"])).toBe("$['first name']['it\\'s']");
        expect(jsonPath(["نام"])).toBe("$['نام']");
    });

    it("writes JavaScript accessors", () => {
        expect(jsPath(["users", 0, "first name"])).toBe('data.users[0]["first name"]');
        expect(jsPath([], "obj")).toBe("obj");
    });
});

describe("preview", () => {
    it("shows JSON text and cuts long values", () => {
        expect(preview("a")).toBe('"a"');
        expect(preview(null)).toBe("null");
        expect(preview("x".repeat(200), 10)).toBe('"xxxxxxxx…');
    });
});

describe("stats", () => {
    it("counts nodes, containers, and depth", () => {
        expect(stats({ a: [1, { b: null }], c: "x" })).toEqual({
            nodes: 6,
            depth: 3,
            objects: 2,
            arrays: 1,
        });
    });

    it("handles very deep input without recursion", () => {
        const deep = JSON.parse("[".repeat(5000) + "]".repeat(5000));
        expect(stats(deep).depth).toBe(4999);
    });
});

describe("containerPaths", () => {
    it("lists containers down to a level", () => {
        expect(containerPaths({ a: { b: { c: 1 } }, d: [[1]] }, 1)).toEqual(["$", "$.a", "$.d"]);
    });
});

describe("parseJson", () => {
    it("rejects invalid JSON", () => {
        expect(() => parseJson("{x}")).toThrow(ToolFailure);
        expect(parseJson("[1]")).toEqual([1]);
    });
});

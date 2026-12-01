import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { jsonToToml, tomlToJson } from "./logic";

describe("logic", () => {
    it("converts both ways", () => {
        expect(JSON.parse(tomlToJson('name = "x"\n[a]\nb = 1'))).toEqual({
            name: "x",
            a: { b: 1 },
        });
        expect(jsonToToml('{"name":"x","a":{"b":1}}')).toBe('name = "x"\n\n[a]\nb = 1\n');
    });

    it("rejects invalid JSON", () => {
        expect(() => jsonToToml("{")).toThrow(ToolFailure);
    });
});

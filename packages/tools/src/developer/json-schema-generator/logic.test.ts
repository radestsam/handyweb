import { Validator } from "@cfworker/json-schema";
import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { detectFormat, generateSchema, type SchemaOptions } from "./logic";

const options: SchemaOptions = { draft: "2020-12", formats: true, strict: false };

const sample = {
    id: 7,
    name: "Sara",
    score: 12.5,
    email: "sara@example.com",
    created: "2026-11-30T10:00:00Z",
    tags: ["a", "b"],
    address: { city: "Tehran", zip: null },
    users: [{ id: 1, name: "A" }, { id: 2 }],
    empty: [],
};

function schemaOf(value: unknown, overrides: Partial<SchemaOptions> = {}) {
    return JSON.parse(generateSchema(JSON.stringify(value), { ...options, ...overrides }));
}

describe("detectFormat", () => {
    it("finds common string formats", () => {
        expect(detectFormat("2026-11-30")).toBe("date");
        expect(detectFormat("2026-11-30T10:00:00+03:30")).toBe("date-time");
        expect(detectFormat("10:00:00")).toBe("time");
        expect(detectFormat("a@b.co")).toBe("email");
        expect(detectFormat("https://handyweb.ir/fa/")).toBe("uri");
        expect(detectFormat("0190a7c2-4b3e-7c8d-9e0f-123456789abc")).toBe("uuid");
        expect(detectFormat("192.168.1.10")).toBe("ipv4");
        expect(detectFormat("hello")).toBeNull();
        expect(detectFormat("2026-13-01")).toBeNull();
    });
});

describe("generateSchema", () => {
    it("describes the sample, and the sample matches it", () => {
        const schema = schemaOf(sample);
        expect(schema.$schema).toBe("https://json-schema.org/draft/2020-12/schema");
        expect(schema.type).toBe("object");
        expect(schema.required).toEqual(Object.keys(sample));
        expect(schema.properties.id).toEqual({ type: "integer" });
        expect(schema.properties.score).toEqual({ type: "number" });
        expect(schema.properties.email).toEqual({ type: "string", format: "email" });
        expect(schema.properties.created).toEqual({ type: "string", format: "date-time" });
        expect(schema.properties.tags).toEqual({ type: "array", items: { type: "string" } });
        expect(schema.properties.address.properties.zip).toEqual({ type: "null" });
        expect(schema.properties.users.items.required).toEqual(["id"]);
        expect(schema.properties.empty).toEqual({ type: "array" });
        expect(new Validator(schema, "2020-12").validate(sample).valid).toBe(true);
    });

    it("leaves out formats when asked, and keeps a format only when every string has it", () => {
        expect(schemaOf({ e: "a@b.co" }, { formats: false }).properties.e).toEqual({
            type: "string",
        });
        expect(schemaOf(["2026-01-01", "x"]).items).toEqual({ type: "string" });
    });

    it("closes objects in strict mode", () => {
        const schema = schemaOf({ a: { b: 1 } }, { strict: true });
        expect(schema.additionalProperties).toBe(false);
        expect(schema.properties.a.additionalProperties).toBe(false);
        expect(new Validator(schema, "2020-12").validate({ a: { b: 1, c: 2 } }).valid).toBe(false);
    });

    it("joins types: integer and number, nullable values, and mixed kinds", () => {
        expect(schemaOf([1, 2.5]).items).toEqual({ type: "number" });
        expect(schemaOf(["a", null]).items).toEqual({ type: ["string", "null"] });
        expect(schemaOf([{ a: 1 }, null]).items).toEqual({
            type: ["object", "null"],
            properties: { a: { type: "integer" } },
            required: ["a"],
        });
        const mixed = schemaOf([{ a: 1 }, [1], "x", 2]);
        expect(mixed.items.anyOf).toEqual([
            { type: "object", properties: { a: { type: "integer" } }, required: ["a"] },
            { type: "array", items: { type: "integer" } },
            { type: ["string", "integer"] },
        ]);
        expect(new Validator(mixed, "2020-12").validate([{ a: 1 }, [1], "x", 2]).valid).toBe(true);
    });

    it("writes the draft 7 URI", () => {
        const schema = schemaOf(sample, { draft: "07" });
        expect(schema.$schema).toBe("http://json-schema.org/draft-07/schema#");
        expect(new Validator(schema, "7").validate(sample).valid).toBe(true);
    });

    it("rejects invalid and too deep input", () => {
        expect(() => generateSchema("{", options)).toThrow(ToolFailure);
        expect(() => generateSchema("[".repeat(80) + "]".repeat(80), options)).toThrow(ToolFailure);
    });
});

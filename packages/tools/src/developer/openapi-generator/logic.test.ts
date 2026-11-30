import { parse } from "yaml";
import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import {
    buildOpenApi,
    operationId,
    pathParameters,
    schemaOf,
    writeOpenApi,
    type ApiSpec,
} from "./logic";

const spec: ApiSpec = {
    title: "Shop API",
    version: "2.0.0",
    description: "",
    server: "https://api.example.com/v2",
    endpoints: [
        {
            method: "get",
            path: "/users/{id}",
            summary: "Get one user",
            tag: "users",
            request: "",
            response: '{"id":1,"email":"a@b.co","tags":["x"]}',
        },
        {
            method: "post",
            path: "users",
            summary: "",
            tag: "users",
            request: '{"name":"Sara","age":31.5}',
            response: "",
        },
    ],
};

describe("schemaOf", () => {
    it("describes samples with formats and required keys", () => {
        expect(schemaOf({ a: 1, d: "2026-11-30", t: "2026-11-30T10:00:00Z", n: null })).toEqual({
            type: "object",
            properties: {
                a: { type: "integer" },
                d: { type: "string", format: "date" },
                t: { type: "string", format: "date-time" },
                n: { type: "null" },
            },
            required: ["a", "d", "t", "n"],
        });
    });

    it("merges the objects of an array", () => {
        expect(schemaOf([{ a: 1 }, { a: 2.5, b: true }])).toEqual({
            type: "array",
            items: {
                type: "object",
                properties: { a: { type: "integer" }, b: { type: "boolean" } },
                required: ["a"],
            },
        });
        expect(schemaOf([1, 2.5])).toEqual({ type: "array", items: { type: "number" } });
        expect(schemaOf([])).toEqual({ type: "array", items: {} });
    });
});

describe("helpers", () => {
    it("finds path parameters and makes operation ids", () => {
        expect(pathParameters("/shops/{shopId}/items/{id}")).toEqual(["shopId", "id"]);
        expect(operationId("get", "/users/{id}")).toBe("getUsersById");
        expect(operationId("post", "/order-items")).toBe("createOrderItems");
        expect(operationId("delete", "/")).toBe("deleteRoot");
    });
});

describe("buildOpenApi", () => {
    it("builds paths, parameters, bodies, and responses", () => {
        const document = buildOpenApi(spec) as {
            openapi: string;
            servers: unknown;
            paths: Record<string, Record<string, Record<string, unknown>>>;
        };
        expect(document.openapi).toBe("3.1.0");
        expect(document.servers).toEqual([{ url: "https://api.example.com/v2" }]);
        const get = document.paths["/users/{id}"]?.["get"];
        expect(get?.["parameters"]).toEqual([
            { name: "id", in: "path", required: true, schema: { type: "string" } },
        ]);
        expect(get?.["operationId"]).toBe("getUsersById");
        const post = document.paths["/users"]?.["post"];
        expect(post?.["responses"]).toEqual({ "201": { description: "OK" } });
        expect(post?.["requestBody"]).toMatchObject({
            content: {
                "application/json": {
                    schema: { properties: { age: { type: "number" } } },
                },
            },
        });
    });

    it("writes YAML and JSON that read back the same", () => {
        const yaml = writeOpenApi(spec, "yaml");
        expect(yaml.startsWith("openapi: 3.1.0\ninfo:\n  title: Shop API\n")).toBe(true);
        expect(parse(yaml)).toEqual(JSON.parse(writeOpenApi(spec, "json")));
    });

    it("rejects an invalid sample", () => {
        expect(() =>
            buildOpenApi({ ...spec, endpoints: [{ ...spec.endpoints[0]!, response: "{x" }] }),
        ).toThrow(ToolFailure);
    });
});

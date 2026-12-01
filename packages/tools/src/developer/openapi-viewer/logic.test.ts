import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { filterOperations, schemaText, summarize } from "./logic";

const openapi = `
openapi: 3.1.0
info:
  title: Shop API
  version: "2.0"
servers:
  - url: https://api.example.com
paths:
  /users/{id}:
    parameters:
      - name: id
        in: path
        required: true
        schema: { type: integer }
    get:
      summary: Get a user
      tags: [users]
      parameters:
        - $ref: "#/components/parameters/Verbose"
      responses:
        "200":
          description: OK
          content:
            application/json:
              schema: { $ref: "#/components/schemas/User" }
        "404":
          $ref: "#/components/responses/NotFound"
    delete:
      deprecated: true
      responses:
        "204": { description: Deleted }
  /users:
    post:
      operationId: createUser
      requestBody:
        content:
          application/json:
            schema:
              type: object
              required: [name]
              properties:
                name: { type: string }
                email: { type: string, format: email }
      responses:
        "201": { description: Created }
components:
  parameters:
    Verbose:
      name: verbose
      in: query
      schema: { type: boolean }
  responses:
    NotFound:
      description: Not found
  schemas:
    User:
      type: object
      required: [id]
      properties:
        id: { type: integer }
        tags: { type: array, items: { type: string } }
        friend: { $ref: "#/components/schemas/User" }
`;

describe("summarize: OpenAPI 3", () => {
    const api = summarize(openapi);

    it("reads info, servers, and schemas", () => {
        expect(api).toMatchObject({
            version: "OpenAPI 3.1.0",
            title: "Shop API",
            apiVersion: "2.0",
            servers: ["https://api.example.com"],
            schemaCount: 1,
        });
        expect(api.operations.map((o) => `${o.method} ${o.path}`)).toEqual([
            "GET /users/{id}",
            "DELETE /users/{id}",
            "POST /users",
        ]);
    });

    it("merges path parameters and follows $refs", () => {
        const get = api.operations[0]!;
        expect(get.parameters).toEqual([
            { name: "id", location: "path", required: true, type: "integer", description: "" },
            {
                name: "verbose",
                location: "query",
                required: false,
                type: "boolean",
                description: "",
            },
        ]);
        expect(get.responses).toEqual([
            {
                status: "200",
                description: "OK",
                bodies: [
                    {
                        contentType: "application/json",
                        type: "{ id: integer, tags?: string[], friend?: User }",
                    },
                ],
            },
            { status: "404", description: "Not found", bodies: [] },
        ]);
        expect(api.operations[1]?.deprecated).toBe(true);
        expect(api.operations[2]?.requestBodies).toEqual([
            { contentType: "application/json", type: "{ name: string, email?: string (email) }" },
        ]);
    });

    it("filters operations", () => {
        expect(filterOperations(api.operations, "createuser").map((o) => o.method)).toEqual([
            "POST",
        ]);
        expect(filterOperations(api.operations, "USERS")).toHaveLength(3);
    });
});

describe("summarize: Swagger 2.0", () => {
    it("reads body parameters, host, and response schemas", () => {
        const api = summarize(
            JSON.stringify({
                swagger: "2.0",
                info: { title: "Old", version: "1" },
                host: "api.example.com",
                basePath: "/v1",
                schemes: ["https"],
                paths: {
                    "/pets": {
                        post: {
                            parameters: [
                                { name: "body", in: "body", schema: { $ref: "#/definitions/Pet" } },
                                { name: "dry", in: "query", type: "boolean" },
                            ],
                            responses: {
                                "200": {
                                    description: "OK",
                                    schema: { type: "array", items: { $ref: "#/definitions/Pet" } },
                                },
                            },
                        },
                    },
                },
                definitions: { Pet: { type: "object", properties: { name: { type: "string" } } } },
            }),
        );
        expect(api.servers).toEqual(["https://api.example.com/v1"]);
        const post = api.operations[0]!;
        expect(post.requestBodies).toEqual([
            { contentType: "application/json", type: "{ name?: string }" },
        ]);
        expect(post.parameters).toEqual([
            { name: "dry", location: "query", required: false, type: "boolean", description: "" },
        ]);
        expect(post.responses[0]?.bodies[0]?.type).toBe("Pet[]");
    });
});

describe("schemaText", () => {
    it("writes unions, enums, and nullable types", () => {
        const doc = {};
        expect(schemaText(doc, { oneOf: [{ type: "string" }, { type: "integer" }] })).toBe(
            "string | integer",
        );
        expect(schemaText(doc, { enum: ["a", "b"] })).toBe('"a" | "b"');
        expect(schemaText(doc, { type: "string", nullable: true })).toBe("string | null");
        expect(schemaText(doc, { type: ["string", "null"] })).toBe("string | null");
        expect(schemaText(doc, { $ref: "https://x.io/s.json" })).toBe("s.json");
    });
});

describe("errors", () => {
    it("rejects other documents", () => {
        expect(() => summarize("a: 1")).toThrow(ToolFailure);
        expect(() => summarize("{")).toThrow(ToolFailure);
    });
});

import { parse } from "yaml";
import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Reads an OpenAPI 3.x or Swagger 2.0 document (JSON or YAML) into a flat
 * list of operations for display. Local $refs (#/...) are followed; remote
 * $refs are shown by name only, because the tool loads nothing.
 */

type Json = Record<string, unknown>;

export interface Parameter {
    name: string;
    location: string;
    required: boolean;
    type: string;
    description: string;
}

export interface Body {
    contentType: string;
    type: string;
}

export interface Response {
    status: string;
    description: string;
    bodies: Body[];
}

export interface Operation {
    method: string;
    path: string;
    summary: string;
    description: string;
    operationId: string;
    tags: string[];
    deprecated: boolean;
    parameters: Parameter[];
    requestBodies: Body[];
    responses: Response[];
}

export interface ApiSummary {
    version: string;
    title: string;
    apiVersion: string;
    description: string;
    servers: string[];
    operations: Operation[];
    schemaCount: number;
}

const METHODS = ["get", "put", "post", "delete", "options", "head", "patch", "trace"];

function fail(fa: string, en: string, detail: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

const isObject = (value: unknown): value is Json =>
    value !== null && typeof value === "object" && !Array.isArray(value);

const text = (value: unknown): string => (typeof value === "string" ? value : "");

export function parseDocument(source: string): Json {
    let data: unknown;
    try {
        data = /^\s*[{[]/.test(source) ? JSON.parse(source) : parse(source, { maxAliasCount: 100 });
    } catch (error) {
        throw fail(
            "سند JSON یا YAML معتبر نیست.",
            "The document is not valid JSON or YAML.",
            error instanceof Error ? error.name : "parse",
        );
    }
    if (!isObject(data) || (typeof data["openapi"] !== "string" && data["swagger"] !== "2.0")) {
        throw fail(
            "این سند OpenAPI 3 یا Swagger 2.0 نیست: کلید openapi یا swagger ندارد.",
            "This is not an OpenAPI 3 or Swagger 2.0 document: it has no openapi or swagger key.",
            "not openapi",
        );
    }
    return data;
}

/** Follows a local $ref such as #/components/schemas/User. */
export function resolve(doc: Json, value: unknown): unknown {
    let current = value;
    for (
        let hops = 0;
        hops < 20 && isObject(current) && typeof current["$ref"] === "string";
        hops++
    ) {
        const ref = current["$ref"] as string;
        if (!ref.startsWith("#/")) return current;
        let target: unknown = doc;
        for (const raw of ref.slice(2).split("/")) {
            const key = decodeURIComponent(raw).replace(/~1/g, "/").replace(/~0/g, "~");
            target = isObject(target)
                ? target[key]
                : Array.isArray(target)
                  ? target[Number(key)]
                  : undefined;
        }
        if (target === undefined) return current;
        current = target;
    }
    return current;
}

function refName(ref: string): string {
    return ref.slice(ref.lastIndexOf("/") + 1);
}

/** A short text form of a schema: {id: integer, name?: string, tags: string[]}. */
export function schemaText(
    doc: Json,
    schema: unknown,
    depth = 0,
    seen: ReadonlySet<string> = new Set(),
): string {
    if (!isObject(schema)) return "any";
    if (typeof schema["$ref"] === "string") {
        const ref = schema["$ref"] as string;
        const name = refName(ref);
        // A named schema is shown by name below the top level, or when it refers to itself.
        if (depth > 0 || seen.has(ref)) return name;
        const target = resolve(doc, schema);
        if (target === schema) return name;
        return schemaText(doc, target, depth, new Set([...seen, ref]));
    }
    for (const key of ["oneOf", "anyOf", "allOf"] as const) {
        const list = schema[key];
        if (Array.isArray(list)) {
            const joiner = key === "allOf" ? " & " : " | ";
            return list.map((item) => schemaText(doc, item, depth + 1, seen)).join(joiner);
        }
    }
    if (Array.isArray(schema["enum"])) {
        return (schema["enum"] as unknown[]).map((item) => JSON.stringify(item)).join(" | ");
    }
    const type = Array.isArray(schema["type"])
        ? (schema["type"] as string[]).join(" | ")
        : text(schema["type"]);
    const nullable = schema["nullable"] === true ? " | null" : "";
    if (type === "array" || schema["items"] !== undefined) {
        const item = schemaText(doc, schema["items"], depth + 1, seen);
        return `${/[ |&]/.test(item) ? `(${item})` : item}[]${nullable}`;
    }
    if (type === "object" || isObject(schema["properties"])) {
        const properties = isObject(schema["properties"]) ? schema["properties"] : {};
        const required = new Set(
            Array.isArray(schema["required"]) ? (schema["required"] as string[]) : [],
        );
        const keys = Object.keys(properties);
        if (keys.length === 0) return `object${nullable}`;
        if (depth >= 3) return `{…}${nullable}`;
        const fields = keys.map(
            (key) =>
                `${key}${required.has(key) ? "" : "?"}: ${schemaText(doc, properties[key], depth + 1, seen)}`,
        );
        return `{ ${fields.join(", ")} }${nullable}`;
    }
    const format = text(schema["format"]);
    return `${type || "any"}${format ? ` (${format})` : ""}${nullable}`;
}

function parameters(doc: Json, list: unknown, swagger: boolean): Parameter[] {
    if (!Array.isArray(list)) return [];
    return list.map((raw) => {
        const parameter = resolve(doc, raw);
        if (!isObject(parameter))
            return { name: "?", location: "", required: false, type: "any", description: "" };
        const schema = swagger && parameter["in"] !== "body" ? parameter : parameter["schema"];
        return {
            name: text(parameter["name"]),
            location: text(parameter["in"]),
            required: parameter["required"] === true,
            type: schemaText(doc, schema),
            description: text(parameter["description"]),
        };
    });
}

function bodies(doc: Json, content: unknown): Body[] {
    if (!isObject(content)) return [];
    return Object.entries(content).map(([contentType, media]) => ({
        contentType,
        type: isObject(media) ? schemaText(doc, media["schema"]) : "any",
    }));
}

/** Reads a document into a summary of its operations. */
export function summarize(source: string): ApiSummary {
    const doc = parseDocument(source);
    const swagger = doc["swagger"] === "2.0";
    const info = isObject(doc["info"]) ? doc["info"] : {};
    const servers = swagger
        ? [
              `${(Array.isArray(doc["schemes"]) ? doc["schemes"][0] : "https") as string}://${text(doc["host"])}${text(doc["basePath"])}`,
          ].filter(() => text(doc["host"]) !== "")
        : Array.isArray(doc["servers"])
          ? (doc["servers"] as unknown[])
                .map((server) => (isObject(server) ? text(server["url"]) : ""))
                .filter(Boolean)
          : [];

    const operations: Operation[] = [];
    const paths = isObject(doc["paths"]) ? doc["paths"] : {};
    for (const [path, rawItem] of Object.entries(paths)) {
        const item = resolve(doc, rawItem);
        if (!isObject(item)) continue;
        const shared = parameters(doc, item["parameters"], swagger);
        for (const method of METHODS) {
            const operation = item[method];
            if (!isObject(operation)) continue;
            const own = parameters(doc, operation["parameters"], swagger);
            // An operation parameter replaces a path parameter with the same name and place.
            const merged = [
                ...shared.filter(
                    (p) => !own.some((o) => o.name === p.name && o.location === p.location),
                ),
                ...own,
            ];
            const bodyParameter = merged.find((p) => p.location === "body");
            const requestBody = resolve(doc, operation["requestBody"]);
            const requestBodies = swagger
                ? bodyParameter
                    ? [{ contentType: "application/json", type: bodyParameter.type }]
                    : []
                : isObject(requestBody)
                  ? bodies(doc, requestBody["content"])
                  : [];
            const responses = isObject(operation["responses"])
                ? Object.entries(operation["responses"]).map(([status, raw]) => {
                      const response = resolve(doc, raw);
                      const value = isObject(response) ? response : {};
                      return {
                          status,
                          description: text(value["description"]),
                          bodies: swagger
                              ? value["schema"] !== undefined
                                  ? [
                                        {
                                            contentType: "application/json",
                                            type: schemaText(doc, value["schema"]),
                                        },
                                    ]
                                  : []
                              : bodies(doc, value["content"]),
                      };
                  })
                : [];
            operations.push({
                method: method.toUpperCase(),
                path,
                summary: text(operation["summary"]),
                description: text(operation["description"]),
                operationId: text(operation["operationId"]),
                tags: Array.isArray(operation["tags"])
                    ? (operation["tags"] as unknown[]).map(String)
                    : [],
                deprecated: operation["deprecated"] === true,
                parameters: merged.filter((p) => p.location !== "body"),
                requestBodies,
                responses,
            });
        }
    }
    const components = isObject(doc["components"]) ? doc["components"] : {};
    const schemas = swagger ? doc["definitions"] : components["schemas"];
    return {
        version: swagger ? "Swagger 2.0" : `OpenAPI ${text(doc["openapi"])}`,
        title: text(info["title"]),
        apiVersion: text(info["version"]),
        description: text(info["description"]),
        servers,
        operations,
        schemaCount: isObject(schemas) ? Object.keys(schemas).length : 0,
    };
}

/** Operations whose path, summary, tag, or id holds the query (any case). */
export function filterOperations(operations: readonly Operation[], query: string): Operation[] {
    const q = query.trim().toLowerCase();
    if (q === "") return [...operations];
    return operations.filter((operation) =>
        [
            operation.method,
            operation.path,
            operation.summary,
            operation.operationId,
            ...operation.tags,
        ]
            .join(" ")
            .toLowerCase()
            .includes(q),
    );
}

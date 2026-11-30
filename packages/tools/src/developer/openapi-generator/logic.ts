import { stringify } from "yaml";
import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Builds an OpenAPI 3.1 document from a short description of each endpoint
 * and JSON samples of its request and response bodies. The schemas come from
 * the samples, so they describe the samples only.
 */

export const METHODS = ["get", "post", "put", "patch", "delete"] as const;
export type Method = (typeof METHODS)[number];

export interface Endpoint {
    method: Method;
    path: string;
    summary: string;
    tag: string;
    /** A JSON sample of the request body, or "". */
    request: string;
    /** A JSON sample of the 200 response body, or "". */
    response: string;
}

export interface ApiSpec {
    title: string;
    version: string;
    description: string;
    server: string;
    endpoints: Endpoint[];
}

export type OutputFormat = "yaml" | "json";

type Schema = Record<string, unknown>;

/** A JSON Schema for one JSON sample. */
export function schemaOf(value: unknown, depth = 0): Schema {
    if (depth > 32) return {};
    if (value === null) return { type: "null" };
    if (Array.isArray(value)) {
        if (value.length === 0) return { type: "array", items: {} };
        // The first item stands for all of them; objects merge their properties.
        const items = value.map((item) => schemaOf(item, depth + 1));
        return { type: "array", items: mergeSchemas(items) };
    }
    switch (typeof value) {
        case "string":
            return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(value)
                ? { type: "string", format: "date-time" }
                : /^\d{4}-\d{2}-\d{2}$/.test(value)
                  ? { type: "string", format: "date" }
                  : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
                    ? { type: "string", format: "email" }
                    : { type: "string" };
        case "number":
            return { type: Number.isInteger(value) ? "integer" : "number" };
        case "boolean":
            return { type: "boolean" };
        default: {
            const properties: Record<string, Schema> = {};
            for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
                properties[key] = schemaOf(child, depth + 1);
            }
            const keys = Object.keys(properties);
            return keys.length
                ? { type: "object", properties, required: keys }
                : { type: "object" };
        }
    }
}

function mergeSchemas(schemas: Schema[]): Schema {
    const first = schemas[0] as Schema;
    if (schemas.every((schema) => schema["type"] === "object" && schema["properties"])) {
        const properties: Record<string, Schema> = {};
        const counts = new Map<string, number>();
        for (const schema of schemas) {
            for (const [key, child] of Object.entries(
                schema["properties"] as Record<string, Schema>,
            )) {
                properties[key] ??= child;
                counts.set(key, (counts.get(key) ?? 0) + 1);
            }
        }
        const required = [...counts].filter(([, n]) => n === schemas.length).map(([key]) => key);
        return required.length
            ? { type: "object", properties, required }
            : { type: "object", properties };
    }
    if (schemas.every((schema) => schema["type"] === "integer" || schema["type"] === "number")) {
        return {
            type: schemas.some((schema) => schema["type"] === "number") ? "number" : "integer",
        };
    }
    return first;
}

function parseSample(text: string, where: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: `نمونه JSON در ${where} معتبر نیست.`,
                en: `The JSON sample of ${where} is not valid.`,
            },
            "sample",
        );
    }
}

/** "/users/{id}" gives the path parameter "id". */
export function pathParameters(path: string): string[] {
    return [...path.matchAll(/\{([^}/]+)\}/g)].map((match) => match[1] as string);
}

export function buildOpenApi(spec: ApiSpec): Record<string, unknown> {
    const paths: Record<string, Record<string, unknown>> = {};
    for (const endpoint of spec.endpoints) {
        const raw = endpoint.path.trim();
        if (raw === "") continue;
        const path = raw.startsWith("/") ? raw : `/${raw}`;
        const where = `${endpoint.method.toUpperCase()} ${path}`;
        const operation: Record<string, unknown> = {};
        if (endpoint.summary.trim()) operation["summary"] = endpoint.summary.trim();
        if (endpoint.tag.trim()) operation["tags"] = [endpoint.tag.trim()];
        operation["operationId"] = operationId(endpoint.method, path);
        const parameters = pathParameters(path).map((name) => ({
            name,
            in: "path",
            required: true,
            schema: { type: "string" },
        }));
        if (parameters.length) operation["parameters"] = parameters;
        if (endpoint.request.trim()) {
            operation["requestBody"] = {
                required: true,
                content: {
                    "application/json": {
                        schema: schemaOf(parseSample(endpoint.request, where)),
                    },
                },
            };
        }
        const response: Record<string, unknown> = { description: "OK" };
        if (endpoint.response.trim()) {
            const sample = parseSample(endpoint.response, where);
            response["content"] = {
                "application/json": { schema: schemaOf(sample), example: sample },
            };
        }
        operation["responses"] = { [endpoint.method === "post" ? "201" : "200"]: response };
        paths[path] ??= {};
        paths[path][endpoint.method] = operation;
    }
    const info: Record<string, unknown> = {
        title: spec.title.trim() || "API",
        version: spec.version.trim() || "1.0.0",
    };
    if (spec.description.trim()) info["description"] = spec.description.trim();
    const document: Record<string, unknown> = { openapi: "3.1.0", info };
    if (spec.server.trim()) document["servers"] = [{ url: spec.server.trim() }];
    document["paths"] = paths;
    return document;
}

/** listUsers, getUserById, createUser … from the method and the path. */
export function operationId(method: Method, path: string): string {
    const parts = path
        .split("/")
        .filter(Boolean)
        .map((part) => {
            const param = /^\{(.+)\}$/.exec(part);
            const word = (param ? `by ${param[1]}` : part).replace(/[^A-Za-z0-9]+/g, " ").trim();
            return word
                .split(" ")
                .filter(Boolean)
                .map((w) => (w[0] as string).toUpperCase() + w.slice(1))
                .join("");
        })
        .join("");
    const verb: Record<Method, string> = {
        get: "get",
        post: "create",
        put: "replace",
        patch: "update",
        delete: "delete",
    };
    return `${verb[method]}${parts || "Root"}`;
}

export function writeOpenApi(spec: ApiSpec, format: OutputFormat): string {
    const document = buildOpenApi(spec);
    return format === "json"
        ? JSON.stringify(document, null, 2)
        : stringify(document, { lineWidth: 0, aliasDuplicateObjects: false });
}

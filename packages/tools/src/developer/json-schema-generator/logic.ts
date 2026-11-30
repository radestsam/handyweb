import { ToolFailure } from "@handyweb/core/runtime";

/*
 * A JSON Schema inferred from one JSON sample. The schema describes the
 * sample, not every value that the real data can hold: a field is required
 * when every object at its place has it, and a string gets a format only when
 * every string at its place has that format.
 */

export type Draft = "2020-12" | "07";

export const DRAFT_URIS: Record<Draft, string> = {
    "2020-12": "https://json-schema.org/draft/2020-12/schema",
    "07": "http://json-schema.org/draft-07/schema#",
};

/** The deepest nesting that the tool reads. */
export const MAX_DEPTH = 64;

export type StringFormat = "date-time" | "date" | "time" | "email" | "uri" | "uuid" | "ipv4";

const FORMATS: ReadonlyArray<[StringFormat, RegExp]> = [
    ["date-time", /^\d{4}-\d{2}-\d{2}[Tt ]\d{2}:\d{2}:\d{2}(\.\d+)?([Zz]|[+-]\d{2}:\d{2})$/],
    ["date", /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/],
    ["time", /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d(\.\d+)?([Zz]|[+-]\d{2}:\d{2})?$/],
    ["email", /^[^\s@]+@[^\s@]+\.[^\s@]+$/],
    ["uri", /^[A-Za-z][A-Za-z0-9+.-]*:\/\/\S+$/],
    ["uuid", /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i],
    ["ipv4", /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/],
];

export function detectFormat(value: string): StringFormat | null {
    for (const [format, pattern] of FORMATS) if (pattern.test(value)) return format;
    return null;
}

interface TypeInfo {
    /** The format that every string here has; null when they differ or have none. */
    string?: { format: StringFormat | null };
    int?: true;
    float?: true;
    boolean?: true;
    null?: true;
    array?: TypeInfo;
    object?: ObjectInfo;
}

interface ObjectInfo {
    count: number;
    fields: Map<string, { type: TypeInfo; count: number }>;
}

function fail(fa: string, en: string, detail?: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

function infer(value: unknown, depth: number): TypeInfo {
    if (depth > MAX_DEPTH) {
        throw fail(
            `داده بیش از ${MAX_DEPTH} لایه تودرتو است.`,
            `The data is nested more than ${MAX_DEPTH} levels deep.`,
            "too deep",
        );
    }
    if (value === null) return { null: true };
    if (typeof value === "string") return { string: { format: detectFormat(value) } };
    if (typeof value === "boolean") return { boolean: true };
    if (typeof value === "number") return Number.isInteger(value) ? { int: true } : { float: true };
    if (Array.isArray(value)) {
        let item: TypeInfo = {};
        for (const element of value) item = merge(item, infer(element, depth + 1));
        return { array: item };
    }
    const fields: ObjectInfo["fields"] = new Map();
    for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
        fields.set(key, { type: infer(child, depth + 1), count: 1 });
    }
    return { object: { count: 1, fields } };
}

function merge(a: TypeInfo, b: TypeInfo): TypeInfo {
    const out: TypeInfo = { ...a };
    if (b.string) {
        out.string = a.string
            ? { format: a.string.format === b.string.format ? a.string.format : null }
            : b.string;
    }
    if (b.int) out.int = true;
    if (b.float) out.float = true;
    if (b.boolean) out.boolean = true;
    if (b.null) out.null = true;
    if (b.array) out.array = a.array ? merge(a.array, b.array) : b.array;
    if (b.object) {
        if (!a.object) out.object = b.object;
        else {
            const fields: ObjectInfo["fields"] = new Map(a.object.fields);
            for (const [key, field] of b.object.fields) {
                const known = fields.get(key);
                fields.set(
                    key,
                    known
                        ? { type: merge(known.type, field.type), count: known.count + field.count }
                        : field,
                );
            }
            out.object = { count: a.object.count + b.object.count, fields };
        }
    }
    return out;
}

export interface SchemaOptions {
    draft: Draft;
    /** Add "format" to strings that all match one format. */
    formats: boolean;
    /** Add "additionalProperties": false to every object. */
    strict: boolean;
}

type Schema = Record<string, unknown>;

function toSchema(info: TypeInfo, options: SchemaOptions): Schema {
    const simple: string[] = [];
    if (info.string) simple.push("string");
    if (info.float) simple.push("number");
    else if (info.int) simple.push("integer");
    if (info.boolean) simple.push("boolean");
    if (info.null) simple.push("null");

    const parts: Schema[] = [];
    if (info.object) {
        const object = info.object;
        const properties: Record<string, Schema> = {};
        const required: string[] = [];
        for (const [key, field] of object.fields) {
            properties[key] = toSchema(field.type, options);
            if (field.count === object.count) required.push(key);
        }
        const schema: Schema = { type: "object", properties };
        if (required.length) schema["required"] = required;
        if (options.strict) schema["additionalProperties"] = false;
        parts.push(schema);
    }
    if (info.array) {
        const items = toSchema(info.array, options);
        parts.push(Object.keys(items).length ? { type: "array", items } : { type: "array" });
    }

    const format = options.formats ? info.string?.format : null;
    const simpleSchema = (): Schema => {
        const schema: Schema = { type: simple.length === 1 ? simple[0] : simple };
        if (format) schema["format"] = format;
        return schema;
    };

    if (parts.length === 0) return simple.length ? simpleSchema() : {};
    if (parts.length === 1 && simple.length === 0) return parts[0] as Schema;
    if (parts.length === 1 && simple.length === 1 && simple[0] === "null") {
        // A nullable object or array: one schema with two types.
        const [only] = parts as [Schema];
        return { ...only, type: [only["type"], "null"] };
    }
    return { anyOf: [...parts, ...(simple.length ? [simpleSchema()] : [])] };
}

/** Reads a JSON sample and writes a JSON Schema that it matches. */
export function generateSchema(text: string, options: SchemaOptions): string {
    let data: unknown;
    try {
        data = JSON.parse(text);
    } catch (error) {
        throw fail(
            "ورودی JSON معتبر نیست.",
            "The input is not valid JSON.",
            error instanceof Error ? error.message : undefined,
        );
    }
    const schema = { $schema: DRAFT_URIS[options.draft], ...toSchema(infer(data, 0), options) };
    return JSON.stringify(schema, null, 2);
}

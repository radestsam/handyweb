import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Type inference from a JSON sample, and code for the inferred types in
 * TypeScript, Go, and Python. The tool sees one sample only, so it can only
 * describe what the sample holds: a field that is absent from some objects of
 * an array is optional, and a field that is null in the sample is nullable.
 */

export type Language = "typescript" | "go" | "python";

export const LANGUAGES: readonly Language[] = ["typescript", "go", "python"];

/** The deepest nesting that the tool reads. */
export const MAX_DEPTH = 64;

/** What the sample showed at one place in the data. */
interface TypeInfo {
    string?: true;
    int?: true;
    float?: true;
    boolean?: true;
    null?: true;
    /** The merged type of all the items of all the arrays seen here. */
    array?: TypeInfo;
    object?: ObjectInfo;
}

interface ObjectInfo {
    /** How many objects were merged into this one. */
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
    if (typeof value === "string") return { string: true };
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

function mergeObjects(a: ObjectInfo, b: ObjectInfo): ObjectInfo {
    const fields: ObjectInfo["fields"] = new Map();
    for (const [key, field] of a.fields) fields.set(key, field);
    for (const [key, field] of b.fields) {
        const known = fields.get(key);
        fields.set(
            key,
            known
                ? { type: merge(known.type, field.type), count: known.count + field.count }
                : field,
        );
    }
    return { count: a.count + b.count, fields };
}

function merge(a: TypeInfo, b: TypeInfo): TypeInfo {
    const out: TypeInfo = { ...a };
    if (b.string) out.string = true;
    if (b.int) out.int = true;
    if (b.float) out.float = true;
    if (b.boolean) out.boolean = true;
    if (b.null) out.null = true;
    if (b.array) out.array = a.array ? merge(a.array, b.array) : b.array;
    if (b.object) out.object = a.object ? mergeObjects(a.object, b.object) : b.object;
    return out;
}

/* Names */

const SPLIT = /[^\p{L}\p{N}]+|(?<=\p{Ll})(?=\p{Lu})/u;

function words(text: string): string[] {
    return text.split(SPLIT).filter(Boolean);
}

/** "user_name" and "user-name" become "UserName". Only ASCII letters and digits are kept. */
export function pascalCase(text: string): string {
    const name = words(text)
        .map((word) => word.replace(/[^A-Za-z0-9]/g, ""))
        .filter(Boolean)
        .map((word) => word[0]!.toUpperCase() + word.slice(1))
        .join("");
    return /^[A-Za-z]/.test(name) ? name : `T${name}`;
}

/** A light singular form for the type of an array item: "users" to "User". */
function singular(name: string): string {
    if (/ies$/.test(name) && name.length > 4) return `${name.slice(0, -3)}y`;
    if (/(ss|us|is)$/.test(name)) return name;
    if (/s$/.test(name) && name.length > 2) return name.slice(0, -1);
    return `${name}Item`;
}

/** Each object type gets one name. Objects with the same fields and types share it. */
interface Naming {
    names: Map<ObjectInfo, string>;
    /** Every named object, children before their parents. */
    order: ObjectInfo[];
}

function signature(info: TypeInfo, naming: Naming): string {
    const parts: string[] = [];
    if (info.string) parts.push("s");
    if (info.int) parts.push("i");
    if (info.float) parts.push("f");
    if (info.boolean) parts.push("b");
    if (info.null) parts.push("n");
    if (info.array) parts.push(`[${signature(info.array, naming)}]`);
    if (info.object) parts.push(`{${naming.names.get(info.object)}}`);
    return parts.join("|");
}

function nameAll(root: TypeInfo, rootName: string): Naming {
    const naming: Naming = { names: new Map(), order: [] };
    const taken = new Set<string>([rootName]);
    const bySignature = new Map<string, string>();

    const visit = (info: TypeInfo, suggested: string, isRoot: boolean): void => {
        if (info.array) visit(info.array, singular(suggested), false);
        const object = info.object;
        // An empty object is a map in every language, so it gets no name.
        if (!object || object.fields.size === 0) return;
        for (const [key, field] of object.fields) visit(field.type, pascalCase(key), false);
        const fields = [...object.fields]
            .map(
                ([key, field]) =>
                    `${key}${field.count < object.count ? "?" : ""}:${signature(field.type, naming)}`,
            )
            .join(",");
        const known = bySignature.get(fields);
        if (known && !isRoot) {
            naming.names.set(object, known);
            return;
        }
        let name = isRoot ? rootName : suggested;
        if (!isRoot) {
            for (let n = 2; taken.has(name); n++) name = `${suggested}${n}`;
            taken.add(name);
        }
        bySignature.set(fields, name);
        naming.names.set(object, name);
        naming.order.push(object);
    };

    visit(root, rootName, root.object !== undefined);
    return naming;
}

/* Emitters */

interface Emitter {
    expression(info: TypeInfo): string;
    declaration(object: ObjectInfo, name: string): string;
    /** A type name for a root that is not an object. */
    alias(name: string, info: TypeInfo): string;
    header(): string;
}

function kinds(info: TypeInfo): number {
    return [info.string, info.int || info.float, info.boolean, info.array, info.object].filter(
        Boolean,
    ).length;
}

function typescript(naming: Naming): Emitter {
    const key = (name: string) => (/^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name));
    const expression = (info: TypeInfo): string => {
        const parts: string[] = [];
        if (info.string) parts.push("string");
        if (info.int || info.float) parts.push("number");
        if (info.boolean) parts.push("boolean");
        if (info.object) {
            parts.push(naming.names.get(info.object) ?? "Record<string, unknown>");
        }
        if (info.array) {
            const item = expression(info.array);
            parts.push(/[ |]/.test(item) ? `(${item})[]` : `${item}[]`);
        }
        if (info.null) parts.push("null");
        return parts.length ? parts.join(" | ") : "unknown";
    };
    return {
        expression,
        header: () => "",
        alias: (name, info) => `export type ${name} = ${expression(info)};`,
        declaration(object, name) {
            const lines = [...object.fields].map(([field, { type, count }]) => {
                const optional = count < object.count ? "?" : "";
                return `    ${key(field)}${optional}: ${expression(type)};`;
            });
            return `export interface ${name} {\n${lines.join("\n")}\n}`;
        },
    };
}

const GO_INITIALISMS = new Set([
    "Api",
    "Dns",
    "Html",
    "Http",
    "Https",
    "Id",
    "Ip",
    "Json",
    "Sql",
    "Ssh",
    "Tcp",
    "Tls",
    "Ttl",
    "Udp",
    "Uri",
    "Url",
    "Uuid",
    "Xml",
]);

function goField(name: string): string {
    const parts = words(name)
        .map((word) => word.replace(/[^A-Za-z0-9]/g, ""))
        .filter(Boolean)
        .map((word) => word[0]!.toUpperCase() + word.slice(1));
    const joined = parts
        .map((word) => (GO_INITIALISMS.has(word) ? word.toUpperCase() : word))
        .join("");
    return /^[A-Za-z]/.test(joined) ? joined : `Field${joined}`;
}

function go(naming: Naming): Emitter {
    const base = (info: TypeInfo): string => {
        if (kinds(info) !== 1) return "any";
        if (info.string) return "string";
        if (info.float) return "float64";
        if (info.int) return "int64";
        if (info.boolean) return "bool";
        if (info.object) return naming.names.get(info.object) ?? "map[string]any";
        return `[]${expression(info.array as TypeInfo)}`;
    };
    const expression = (info: TypeInfo): string => {
        const type = base(info);
        // A slice or a map can already be nil, so it needs no pointer.
        const pointer = info.null && !/^(\[\]|map\[|any$)/.test(type);
        return pointer ? `*${type}` : type;
    };
    return {
        expression,
        header: () => "package main",
        alias: (name, info) => `type ${name} ${expression(info)}`,
        declaration(object, name) {
            const used = new Set<string>();
            const rows = [...object.fields].map(([field, { type, count }]) => {
                let goName = goField(field);
                const stem = goName;
                for (let n = 2; used.has(goName); n++) goName = `${stem}${n}`;
                used.add(goName);
                const omit = count < object.count ? ",omitempty" : "";
                return [goName, expression(type), `\`json:${JSON.stringify(field + omit)}\``];
            });
            // gofmt aligns the field names, the types, and the tags in columns.
            const width = (column: number) => Math.max(...rows.map((row) => row[column]!.length));
            const lines = rows.map(
                ([field, type, tag]) =>
                    `\t${field!.padEnd(width(0))} ${type!.padEnd(width(1))} ${tag}`,
            );
            return `type ${name} struct {\n${lines.join("\n")}\n}`;
        },
    };
}

const PYTHON_KEYWORDS = new Set(
    (
        "False None True and as assert async await break class continue def del elif else except " +
        "finally for from global if import in is lambda nonlocal not or pass raise return try " +
        "while with yield"
    ).split(" "),
);

function python(naming: Naming): Emitter {
    const used = new Set<string>();
    const expression = (info: TypeInfo): string => {
        const parts: string[] = [];
        if (info.string) parts.push("str");
        if (info.float) parts.push("float");
        else if (info.int) parts.push("int");
        if (info.boolean) parts.push("bool");
        if (info.object) {
            const name = naming.names.get(info.object);
            if (!name) used.add("Any");
            parts.push(name ?? "dict[str, Any]");
        }
        if (info.array) parts.push(`list[${expression(info.array)}]`);
        if (info.null) parts.push("None");
        if (parts.length === 0) {
            used.add("Any");
            return "Any";
        }
        return parts.join(" | ");
    };
    return {
        expression,
        header: () => (used.size ? `from typing import ${[...used].sort().join(", ")}` : ""),
        alias: (name, info) => `${name} = ${expression(info)}`,
        declaration(object, name) {
            used.add("TypedDict");
            const entries = [...object.fields].map(([field, { type, count }]) => {
                let annotation = expression(type);
                if (count < object.count) {
                    used.add("NotRequired");
                    annotation = `NotRequired[${annotation}]`;
                }
                return [field, annotation] as const;
            });
            const plain = entries.every(
                ([field]) => /^[A-Za-z_]\w*$/.test(field) && !PYTHON_KEYWORDS.has(field),
            );
            if (plain) {
                const lines = entries.map(([field, annotation]) => `    ${field}: ${annotation}`);
                return `class ${name}(TypedDict):\n${lines.join("\n")}`;
            }
            // A key that is not a Python name needs the functional form of TypedDict.
            const lines = entries.map(
                ([field, annotation]) => `    ${JSON.stringify(field)}: ${annotation},`,
            );
            return `${name} = TypedDict(\n    "${name}",\n    {\n${lines.map((line) => `    ${line}`).join("\n")}\n    },\n)`;
        },
    };
}

export interface CodeOptions {
    language: Language;
    /** The name of the top-level type. */
    rootName: string;
}

/** Reads a JSON sample and writes the types that describe it. */
export function jsonToCode(text: string, options: CodeOptions): string {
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
    const rootName = pascalCase(options.rootName.trim() || "Root");
    const root = infer(data, 0);
    const naming = nameAll(root, rootName);
    const emitter =
        options.language === "typescript"
            ? typescript(naming)
            : options.language === "go"
              ? go(naming)
              : python(naming);

    const blocks = naming.order.map((object) =>
        emitter.declaration(object, naming.names.get(object) as string),
    );
    // Python needs a type before its first use. TypeScript and Go read better with the root first.
    if (options.language !== "python") blocks.reverse();
    if (!root.object || naming.names.get(root.object) !== rootName) {
        const alias = emitter.alias(rootName, root);
        if (options.language === "python") blocks.push(alias);
        else blocks.unshift(alias);
    }
    const header = emitter.header();
    return [header, ...blocks].filter(Boolean).join("\n\n") + "\n";
}

import { ToolFailure } from "@handyweb/core/runtime";

/*
 * JSON and XML in both directions, with a common mapping:
 *   element         -> key with an object, a string, or an array (repeated)
 *   attribute a="1" -> "@a": "1"
 *   text with attributes or children -> "#text"
 * XML is read with the XML parser of the browser (DOMParser), which does not
 * load external entities.
 */

export type Direction = "json-to-xml" | "xml-to-json";

export interface XmlOptions {
    /** The name of the root element when the JSON has no single top-level key. */
    root: string;
    indent: number;
}

export interface JsonOptions {
    /** Read "12", "true", and "false" as numbers and booleans. */
    types: boolean;
    indent: number;
}

function fail(fa: string, en: string, detail?: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

/** Makes a valid XML name: letters, digits, _, -, and . (not first). */
export function xmlName(name: string): string {
    let cleaned = name.replace(/[^\p{L}\p{N}_.-]/gu, "_");
    if (!/^[\p{L}_]/u.test(cleaned)) cleaned = `_${cleaned}`;
    if (/^xml/i.test(cleaned)) cleaned = `_${cleaned}`;
    return cleaned;
}

function escapeText(value: string): string {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeAttribute(value: string): string {
    return escapeText(value).replace(/"/g, "&quot;");
}

function scalar(value: unknown): string {
    return value === null ? "" : String(value);
}

export function jsonToXml(text: string, options: XmlOptions): string {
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
    const pad = (level: number) => " ".repeat(options.indent * level);
    const newline = options.indent > 0 ? "\n" : "";

    const element = (name: string, value: unknown, level: number): string => {
        const tag = xmlName(name);
        if (Array.isArray(value))
            return value.map((item) => element(name, item, level)).join(newline);
        if (value === null || typeof value !== "object") {
            const content = scalar(value);
            return content === ""
                ? `${pad(level)}<${tag}/>`
                : `${pad(level)}<${tag}>${escapeText(content)}</${tag}>`;
        }
        const entries = Object.entries(value as Record<string, unknown>);
        const attributes = entries
            .filter(([key]) => key.startsWith("@"))
            .map(([key, item]) => ` ${xmlName(key.slice(1))}="${escapeAttribute(scalar(item))}"`)
            .join("");
        const textValue = entries.find(([key]) => key === "#text")?.[1];
        const children = entries.filter(([key]) => !key.startsWith("@") && key !== "#text");
        if (children.length === 0) {
            const content = textValue === undefined ? "" : escapeText(scalar(textValue));
            return content === ""
                ? `${pad(level)}<${tag}${attributes}/>`
                : `${pad(level)}<${tag}${attributes}>${content}</${tag}>`;
        }
        const inner = children.map(([key, item]) => element(key, item, level + 1));
        if (textValue !== undefined)
            inner.unshift(`${pad(level + 1)}${escapeText(scalar(textValue))}`);
        return `${pad(level)}<${tag}${attributes}>${newline}${inner.join(newline)}${newline}${pad(level)}</${tag}>`;
    };

    const keys =
        data !== null && typeof data === "object" && !Array.isArray(data) ? Object.keys(data) : [];
    const single =
        keys.length === 1 && !Array.isArray((data as Record<string, unknown>)[keys[0] as string]);
    const body = single
        ? element(keys[0] as string, (data as Record<string, unknown>)[keys[0] as string], 0)
        : element(options.root.trim() || "root", Array.isArray(data) ? { item: data } : data, 0);
    return `<?xml version="1.0" encoding="UTF-8"?>\n${body}\n`;
}

type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

function typed(value: string, types: boolean): JsonValue {
    if (!types) return value;
    if (value === "true") return true;
    if (value === "false") return false;
    if (/^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(value)) return Number(value);
    return value;
}

function readElement(element: Element, options: JsonOptions): JsonValue {
    // No prototype, so an element named __proto__ is a plain key.
    const out = Object.create(null) as Record<string, JsonValue>;
    for (const attribute of Array.from(element.attributes)) {
        out[`@${attribute.name}`] = typed(attribute.value, options.types);
    }
    let text = "";
    const children: Element[] = [];
    for (const node of Array.from(element.childNodes)) {
        if (node.nodeType === 1) children.push(node as Element);
        else if (node.nodeType === 3 || node.nodeType === 4) text += node.nodeValue ?? "";
    }
    // Names seen more than once become arrays.
    const repeated = new Set<string>();
    for (const child of children) {
        const value = readElement(child, options);
        const name = child.nodeName;
        const known = out[name];
        if (known === undefined) out[name] = value;
        else if (repeated.has(name)) (known as JsonValue[]).push(value);
        else {
            out[name] = [known, value];
            repeated.add(name);
        }
    }
    const trimmed = text.trim();
    if (children.length === 0 && Object.keys(out).length === 0)
        return typed(trimmed, options.types);
    if (trimmed !== "") out["#text"] = typed(trimmed, options.types);
    return out;
}

export function xmlToJson(text: string, options: JsonOptions): string {
    const doc = new DOMParser().parseFromString(text, "application/xml");
    const error = doc.getElementsByTagName("parsererror")[0];
    if (error || !doc.documentElement) {
        throw fail("ورودی XML معتبر نیست.", "The input is not well-formed XML.", "parsererror");
    }
    const root = doc.documentElement;
    return JSON.stringify(
        { [root.nodeName]: readElement(root, options) },
        null,
        options.indent || undefined,
    );
}

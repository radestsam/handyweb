import { ToolFailure } from "@handyweb/core/runtime";
import { detectDelimiter, parseCsv } from "../json-csv/logic";

/*
 * Flat tables between CSV and XML. One XML element per row, and one child
 * element (or attribute) per column. XML that is deeper than that is lossy:
 * the text of a nested element goes into its column, and the tool says so.
 */

export type Direction = "xml-to-csv" | "csv-to-xml";

function fail(fa: string, en: string, detail?: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

export function xmlName(name: string, fallback: string): string {
    let cleaned = name.trim().replace(/[^\p{L}\p{N}_.-]/gu, "_");
    if (cleaned === "") return fallback;
    if (!/^[\p{L}_]/u.test(cleaned)) cleaned = `_${cleaned}`;
    if (/^xml/i.test(cleaned)) cleaned = `_${cleaned}`;
    return cleaned;
}

function escapeText(value: string): string {
    return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export interface CsvToXmlOptions {
    root: string;
    row: string;
}

export function csvToXml(text: string, options: CsvToXmlOptions): string {
    const rows = parseCsv(text, detectDelimiter(text));
    const header = rows[0];
    if (!header || header.length === 0) {
        throw fail("CSV سرستون ندارد.", "The CSV has no header row.", "no header");
    }
    // Each column gets a valid and unique element name.
    const used = new Set<string>();
    const names = header.map((cell, index) => {
        const base = xmlName(cell, `column${index + 1}`);
        let name = base;
        for (let n = 2; used.has(name); n++) name = `${base}_${n}`;
        used.add(name);
        return name;
    });
    const root = xmlName(options.root, "rows");
    const row = xmlName(options.row, "row");
    const body = rows.slice(1).map((cells) => {
        const fields = names.map((name, c) => {
            const value = cells[c] ?? "";
            return value === "" ? `    <${name}/>` : `    <${name}>${escapeText(value)}</${name}>`;
        });
        return `  <${row}>\n${fields.join("\n")}\n  </${row}>`;
    });
    return `<?xml version="1.0" encoding="UTF-8"?>\n<${root}>\n${body.join("\n")}${body.length ? "\n" : ""}</${root}>\n`;
}

function quote(value: string): string {
    return /[",\r\n]/.test(value) || /^\s|\s$/.test(value)
        ? `"${value.replace(/"/g, '""')}"`
        : value;
}

export interface XmlToCsvResult {
    csv: string;
    rows: number;
    /** The name of the elements read as rows. */
    rowName: string;
    /** True when some cells held nested elements, so data was flattened. */
    flattened: boolean;
}

function elements(parent: Element): Element[] {
    return Array.from(parent.childNodes).filter((node): node is Element => node.nodeType === 1);
}

export function xmlToCsv(text: string): XmlToCsvResult {
    const doc = new DOMParser().parseFromString(text, "application/xml");
    if (doc.getElementsByTagName("parsererror")[0] || !doc.documentElement) {
        throw fail("ورودی XML معتبر نیست.", "The input is not well-formed XML.", "parsererror");
    }
    // The rows are the most common child element of the root.
    const children = elements(doc.documentElement);
    const counts = new Map<string, number>();
    for (const child of children) counts.set(child.nodeName, (counts.get(child.nodeName) ?? 0) + 1);
    const rowName = [...counts].sort((a, b) => b[1] - a[1])[0]?.[0];
    if (!rowName) {
        throw fail(
            "عنصر ریشه فرزندی ندارد که سطر جدول شود.",
            "The root element has no children to read as rows.",
            "no rows",
        );
    }
    const records = children.filter((child) => child.nodeName === rowName);
    const columns: string[] = [];
    let flattened = false;
    const data = records.map((record) => {
        const cells = new Map<string, string>();
        const add = (name: string, value: string) => {
            if (!columns.includes(name)) columns.push(name);
            // A repeated child joins its values with "; ".
            cells.set(name, cells.has(name) ? `${cells.get(name)}; ${value}` : value);
        };
        for (const attribute of Array.from(record.attributes))
            add(`@${attribute.name}`, attribute.value);
        const fields = elements(record);
        if (fields.length === 0) {
            const value = record.textContent?.trim() ?? "";
            if (value !== "") add(rowName, value);
        }
        for (const field of fields) {
            if (elements(field).length > 0) flattened = true;
            for (const attribute of Array.from(field.attributes)) {
                add(`${field.nodeName}@${attribute.name}`, attribute.value);
            }
            add(field.nodeName, (field.textContent ?? "").replace(/\s+/g, " ").trim());
        }
        return cells;
    });
    const lines = [
        columns.map(quote).join(","),
        ...data.map((cells) => columns.map((column) => quote(cells.get(column) ?? "")).join(",")),
    ];
    return { csv: lines.join("\r\n"), rows: data.length, rowName, flattened };
}

import { ToolFailure } from "@handyweb/core/runtime";

/*
 * JSON as an HTML <table>. An array of objects gives one row per object and
 * one column per key. One object gives a two-column key and value table.
 * Nested values become nested tables, or JSON text. All text is escaped.
 */

export interface HtmlOptions {
    /** Nested objects and arrays as tables; otherwise as JSON text. */
    nested: boolean;
    /** Add a small <style> block. */
    style: boolean;
    indent: number;
}

const MAX_DEPTH = 16;

export function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === "object" && !Array.isArray(value);
}

/** The columns of an array of objects: every key, in first-seen order. */
export function columnsOf(rows: readonly unknown[]): string[] | null {
    if (rows.length === 0 || !rows.every(isRecord)) return null;
    const keys: string[] = [];
    for (const row of rows as Array<Record<string, unknown>>) {
        for (const key of Object.keys(row)) if (!keys.includes(key)) keys.push(key);
    }
    return keys;
}

export function jsonToHtmlTable(text: string, options: HtmlOptions): string {
    let data: unknown;
    try {
        data = JSON.parse(text);
    } catch (error) {
        throw new ToolFailure(
            "invalid-input",
            { fa: "ورودی JSON معتبر نیست.", en: "The input is not valid JSON." },
            error instanceof Error ? error.message : undefined,
        );
    }
    const pad = (level: number) => " ".repeat(options.indent * level);
    const nl = options.indent > 0 ? "\n" : "";

    const cell = (value: unknown, level: number, depth: number): string => {
        if (value === null || value === undefined) return "";
        if (typeof value !== "object") return escapeHtml(String(value));
        if (!options.nested || depth >= MAX_DEPTH)
            return `<code>${escapeHtml(JSON.stringify(value))}</code>`;
        return `${nl}${table(value, level + 1, depth + 1)}${nl}${pad(level)}`;
    };

    const table = (value: unknown, level: number, depth: number): string => {
        const lines: string[] = [];
        const open = (tag: string, l: number) => lines.push(`${pad(l)}<${tag}>`);
        const close = (tag: string, l: number) => lines.push(`${pad(l)}</${tag}>`);
        lines.push(`${pad(level)}<table>`);
        if (Array.isArray(value)) {
            const keys = columnsOf(value);
            if (keys) {
                open("thead", level + 1);
                lines.push(
                    `${pad(level + 2)}<tr>${keys.map((key) => `<th>${escapeHtml(key)}</th>`).join("")}</tr>`,
                );
                close("thead", level + 1);
                open("tbody", level + 1);
                for (const row of value as Array<Record<string, unknown>>) {
                    lines.push(
                        `${pad(level + 2)}<tr>${keys.map((key) => `<td>${cell(row[key], level + 2, depth)}</td>`).join("")}</tr>`,
                    );
                }
                close("tbody", level + 1);
            } else {
                open("tbody", level + 1);
                for (const item of value)
                    lines.push(
                        `${pad(level + 2)}<tr><td>${cell(item, level + 2, depth)}</td></tr>`,
                    );
                close("tbody", level + 1);
            }
        } else if (isRecord(value)) {
            open("tbody", level + 1);
            for (const [key, item] of Object.entries(value)) {
                lines.push(
                    `${pad(level + 2)}<tr><th scope="row">${escapeHtml(key)}</th><td>${cell(item, level + 2, depth)}</td></tr>`,
                );
            }
            close("tbody", level + 1);
        } else {
            lines.push(
                `${pad(level + 1)}<tbody><tr><td>${cell(value, level + 1, depth)}</td></tr></tbody>`,
            );
        }
        lines.push(`${pad(level)}</table>`);
        return lines.join(nl);
    };

    const style = options.style
        ? `<style>${nl}${pad(1)}table { border-collapse: collapse; }${nl}${pad(1)}th, td { border: 1px solid #ccc; padding: 4px 8px; text-align: start; vertical-align: top; }${nl}${pad(1)}th { background: #f4f4f4; }${nl}</style>${nl}`
        : "";
    return `${style}${table(data, 0, 0)}${nl}`;
}

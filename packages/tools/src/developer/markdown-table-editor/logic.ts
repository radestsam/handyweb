import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Reads a GitHub Flavored Markdown table into a grid, and writes a grid back
 * as a tidy table with aligned columns. Escaped pipes (\|) stay in their cell.
 */

export type Align = "none" | "left" | "center" | "right";

export interface MarkdownTable {
    header: string[];
    aligns: Align[];
    rows: string[][];
}

/** Splits one table line into cells, keeping \| inside a cell. */
export function splitRow(line: string): string[] {
    let text = line.trim();
    if (text.startsWith("|")) text = text.slice(1);
    if (text.endsWith("|") && !text.endsWith("\\|")) text = text.slice(0, -1);
    const cells: string[] = [];
    let cell = "";
    for (let i = 0; i < text.length; i++) {
        const char = text[i] as string;
        if (char === "\\" && text[i + 1] === "|") {
            cell += "\\|";
            i++;
        } else if (char === "|") {
            cells.push(cell.trim());
            cell = "";
        } else {
            cell += char;
        }
    }
    cells.push(cell.trim());
    return cells;
}

function readAlign(cell: string): Align | null {
    const text = cell.replace(/\s+/g, "");
    if (!/^:?-+:?$/.test(text)) return null;
    if (text.startsWith(":") && text.endsWith(":")) return "center";
    if (text.endsWith(":")) return "right";
    if (text.startsWith(":")) return "left";
    return "none";
}

export function parseMarkdownTable(text: string): MarkdownTable {
    const lines = text
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line !== "");
    const ruleIndex = lines.findIndex(
        (line, index) => index > 0 && splitRow(line).every((cell) => readAlign(cell) !== null),
    );
    if (lines.length < 2 || ruleIndex !== 1) {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "جدول Markdown یافت نشد. خط دوم باید خط جداکننده باشد، مانند | --- | --- |.",
                en: "No Markdown table found. The second line must be the separator line, such as | --- | --- |.",
            },
            "no table",
        );
    }
    const header = splitRow(lines[0] as string);
    const aligns = splitRow(lines[1] as string).map((cell) => readAlign(cell) ?? "none");
    const width = Math.max(header.length, aligns.length);
    const fit = <T>(list: T[], fill: T) => Array.from({ length: width }, (_, i) => list[i] ?? fill);
    return {
        header: fit(header, ""),
        aligns: fit(aligns, "none" as Align),
        rows: lines.slice(2).map((line) => fit(splitRow(line), "")),
    };
}

function cellWidth(text: string): number {
    return [...text.replace(/[̀-ًͯ-ٰٟ‌‍]/g, "")].length;
}

/** Writes the table; with `pad`, every column has one width. */
export function formatMarkdownTable(table: MarkdownTable, pad: boolean): string {
    const clean = (cell: string) => cell.replace(/\r?\n/g, "<br>").replace(/(?<!\\)\|/g, "\\|");
    const header = table.header.map(clean);
    const rows = table.rows.map((row) => row.map(clean));
    const widths = header.map((_, c) =>
        Math.max(3, ...[header, ...rows].map((row) => cellWidth(row[c] ?? ""))),
    );
    const fit = (text: string, c: number) => {
        if (!pad) return text;
        const space = (widths[c] as number) - cellWidth(text);
        const align = table.aligns[c];
        if (align === "right") return " ".repeat(space) + text;
        if (align === "center")
            return (
                " ".repeat(Math.floor(space / 2)) + text + " ".repeat(space - Math.floor(space / 2))
            );
        return text + " ".repeat(space);
    };
    const line = (row: readonly string[]) =>
        `| ${row.map((cell, c) => fit(cell, c)).join(" | ")} |`;
    const rule = table.aligns.map((align, c) => {
        const size = pad ? (widths[c] as number) : 3;
        if (align === "center") return `:${"-".repeat(Math.max(size - 2, 1))}:`;
        if (align === "right") return `${"-".repeat(Math.max(size - 1, 2))}:`;
        if (align === "left") return `:${"-".repeat(Math.max(size - 1, 2))}`;
        return "-".repeat(size);
    });
    return [line(header), `| ${rule.join(" | ")} |`, ...rows.map(line)].join("\n");
}

export function emptyTable(columns: number, rows: number): MarkdownTable {
    return {
        header: Array.from({ length: columns }, (_, i) => `Column ${i + 1}`),
        aligns: Array.from({ length: columns }, () => "none" as Align),
        rows: Array.from({ length: rows }, () => Array<string>(columns).fill("")),
    };
}

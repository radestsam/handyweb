/*
 * Builds an accessible HTML table from a grid of cells: <caption>, <thead>
 * with <th scope="col">, and an optional row header with <th scope="row">.
 * All cell text is escaped.
 */

export interface TableSpec {
    cells: string[][];
    caption: string;
    headerRow: boolean;
    headerColumn: boolean;
    /** A class name for the <table>, or "". */
    className: string;
    /** Add a small <style> block with borders. */
    style: boolean;
}

export function escapeHtml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

/** Reads cells copied from a spreadsheet: tabs between cells, line breaks between rows. */
export function parseGrid(text: string): string[][] {
    const rows = text
        .replace(/\r\n?/g, "\n")
        .replace(/\n+$/, "")
        .split("\n")
        .map((line) => line.split("\t"));
    const width = Math.max(1, ...rows.map((row) => row.length));
    return rows.map((row) => Array.from({ length: width }, (_, c) => row[c] ?? ""));
}

export function resize(cells: string[][], rows: number, columns: number): string[][] {
    return Array.from({ length: Math.max(1, rows) }, (_, r) =>
        Array.from({ length: Math.max(1, columns) }, (_, c) => cells[r]?.[c] ?? ""),
    );
}

export function buildTable(spec: TableSpec): string {
    const lines: string[] = [];
    if (spec.style) {
        lines.push(
            "<style>",
            "  table { border-collapse: collapse; }",
            "  th, td { border: 1px solid #ccc; padding: 6px 10px; text-align: start; }",
            "  thead th { background: #f4f4f4; }",
            "</style>",
        );
    }
    const className = spec.className.trim() ? ` class="${escapeHtml(spec.className.trim())}"` : "";
    lines.push(`<table${className}>`);
    if (spec.caption.trim()) lines.push(`  <caption>${escapeHtml(spec.caption.trim())}</caption>`);
    const [head, ...rest] = spec.cells;
    const body = spec.headerRow ? rest : spec.cells;
    if (spec.headerRow && head) {
        lines.push("  <thead>", "    <tr>");
        for (const cell of head) lines.push(`      <th scope="col">${escapeHtml(cell)}</th>`);
        lines.push("    </tr>", "  </thead>");
    }
    lines.push("  <tbody>");
    for (const row of body) {
        lines.push("    <tr>");
        row.forEach((cell, c) => {
            lines.push(
                spec.headerColumn && c === 0
                    ? `      <th scope="row">${escapeHtml(cell)}</th>`
                    : `      <td>${escapeHtml(cell)}</td>`,
            );
        });
        lines.push("    </tr>");
    }
    lines.push("  </tbody>", "</table>");
    return `${lines.join("\n")}\n`;
}

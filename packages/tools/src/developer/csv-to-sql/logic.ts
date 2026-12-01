import { ToolFailure } from "@handyweb/core/runtime";
import { detectDelimiter, parseCsv } from "../json-csv/logic";

/*
 * CSV to SQL: an optional CREATE TABLE with column types read from the data,
 * and INSERT statements, for one SQL dialect. Each dialect quotes names and
 * writes strings, booleans, and empty cells in its own way.
 */

export type Dialect = "postgresql" | "mysql" | "sqlite" | "sqlserver";

export const DIALECTS: readonly Dialect[] = ["postgresql", "mysql", "sqlite", "sqlserver"];

export type ColumnKind =
    "integer" | "bigint" | "decimal" | "boolean" | "date" | "timestamp" | "text";

export interface Column {
    name: string;
    kind: ColumnKind;
    /** For decimal: digits in all, and digits after the point. */
    precision: number;
    scale: number;
    /** The longest text, in characters. */
    length: number;
    nullable: boolean;
}

export interface SqlOptions {
    dialect: Dialect;
    table: string;
    create: boolean;
    /** Rows in one INSERT statement. */
    batch: number;
    /** Write empty cells as NULL, not as ''. */
    emptyAsNull: boolean;
}

export function quoteName(name: string, dialect: Dialect): string {
    if (dialect === "mysql") return `\`${name.replace(/`/g, "``")}\``;
    if (dialect === "sqlserver") return `[${name.replace(/]/g, "]]")}]`;
    return `"${name.replace(/"/g, '""')}"`;
}

const INTEGER = /^-?(0|[1-9]\d*)$/;
const DECIMAL = /^-?(0|[1-9]\d*)\.(\d+)$/;
const BOOLEAN = /^(true|false)$/i;
const DATE = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const TIMESTAMP = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/;

/** Finds the narrowest type that every non-empty value of a column fits. */
export function inferColumn(name: string, values: readonly string[]): Column {
    const present = values.filter((value) => value !== "");
    const column: Column = {
        name,
        kind: "text",
        precision: 0,
        scale: 0,
        length: Math.max(0, ...values.map((value) => [...value].length)),
        nullable: present.length < values.length,
    };
    if (present.length === 0) return column;
    if (present.every((value) => INTEGER.test(value))) {
        const big = present.some((value) => Math.abs(Number(value)) > 2_147_483_647);
        column.kind = big ? "bigint" : "integer";
        // Leading zeros (as in postal codes) or digits past 2^53 must stay text.
        if (present.some((value) => !Number.isSafeInteger(Number(value)))) column.kind = "text";
        return column;
    }
    if (present.every((value) => INTEGER.test(value) || DECIMAL.test(value))) {
        let whole = 1;
        let scale = 0;
        for (const value of present) {
            const [int = "", frac = ""] = value.replace("-", "").split(".");
            whole = Math.max(whole, int.length);
            scale = Math.max(scale, frac.length);
        }
        column.kind = "decimal";
        column.scale = Math.min(scale, 18);
        column.precision = Math.min(whole + column.scale, 38);
        return column;
    }
    if (present.every((value) => BOOLEAN.test(value))) column.kind = "boolean";
    else if (present.every((value) => DATE.test(value))) column.kind = "date";
    else if (present.every((value) => TIMESTAMP.test(value) || DATE.test(value)))
        column.kind = "timestamp";
    return column;
}

export function sqlType(column: Column, dialect: Dialect): string {
    switch (column.kind) {
        case "integer":
            return "INTEGER";
        case "bigint":
            return dialect === "sqlite" ? "INTEGER" : "BIGINT";
        case "decimal":
            return dialect === "sqlite"
                ? "NUMERIC"
                : `DECIMAL(${column.precision}, ${column.scale})`;
        case "boolean":
            return dialect === "sqlserver" ? "BIT" : dialect === "sqlite" ? "INTEGER" : "BOOLEAN";
        case "date":
            return dialect === "sqlite" ? "TEXT" : "DATE";
        case "timestamp":
            return dialect === "mysql"
                ? "DATETIME"
                : dialect === "sqlserver"
                  ? "DATETIME2"
                  : dialect === "sqlite"
                    ? "TEXT"
                    : "TIMESTAMP";
        default: {
            if (dialect === "postgresql" || dialect === "sqlite") return "TEXT";
            const size = Math.max(column.length, 1);
            if (dialect === "sqlserver")
                return size <= 4000 ? `NVARCHAR(${size})` : "NVARCHAR(MAX)";
            return size <= 255 ? `VARCHAR(${size})` : "TEXT";
        }
    }
}

function literal(value: string, column: Column, options: SqlOptions): string {
    if (value === "") {
        if (options.emptyAsNull || column.kind !== "text") return "NULL";
        return options.dialect === "sqlserver" ? "N''" : "''";
    }
    switch (column.kind) {
        case "integer":
        case "bigint":
        case "decimal":
            return value;
        case "boolean": {
            const truth = value.toLowerCase() === "true";
            if (options.dialect === "sqlserver" || options.dialect === "sqlite")
                return truth ? "1" : "0";
            return truth ? "TRUE" : "FALSE";
        }
        default: {
            let text = value.replace(/'/g, "''");
            // MySQL reads a backslash as an escape in strings by default.
            if (options.dialect === "mysql") text = text.replace(/\\/g, "\\\\");
            return options.dialect === "sqlserver" ? `N'${text}'` : `'${text}'`;
        }
    }
}

export interface SqlResult {
    sql: string;
    columns: Column[];
    rows: number;
}

export function csvToSql(text: string, options: SqlOptions): SqlResult {
    const rows = parseCsv(text, detectDelimiter(text));
    const header = rows[0];
    if (!header || header.every((cell) => cell.trim() === "")) {
        throw new ToolFailure(
            "invalid-input",
            { fa: "CSV سطر سرستون ندارد.", en: "The CSV has no header row." },
            "header",
        );
    }
    const body = rows.slice(1).filter((row) => row.some((cell) => cell !== ""));
    const used = new Set<string>();
    const columns = header.map((cell, c) => {
        let name = cell.trim() || `column${c + 1}`;
        const base = name;
        for (let n = 2; used.has(name.toLowerCase()); n++) name = `${base}_${n}`;
        used.add(name.toLowerCase());
        return inferColumn(
            name,
            body.map((row) => row[c] ?? ""),
        );
    });
    const table = quoteName(options.table.trim() || "data", options.dialect);
    const names = columns.map((column) => quoteName(column.name, options.dialect)).join(", ");
    const parts: string[] = [];
    if (options.create) {
        const lines = columns.map(
            (column) =>
                `    ${quoteName(column.name, options.dialect)} ${sqlType(column, options.dialect)}${column.nullable ? "" : " NOT NULL"}`,
        );
        parts.push(`CREATE TABLE ${table} (\n${lines.join(",\n")}\n);`);
    }
    const batch = Math.max(1, Math.floor(options.batch));
    for (let start = 0; start < body.length; start += batch) {
        const values = body
            .slice(start, start + batch)
            .map(
                (row) =>
                    `    (${columns.map((column, c) => literal(row[c] ?? "", column, options)).join(", ")})`,
            );
        parts.push(`INSERT INTO ${table} (${names}) VALUES\n${values.join(",\n")};`);
    }
    return { sql: parts.join("\n\n"), columns, rows: body.length };
}

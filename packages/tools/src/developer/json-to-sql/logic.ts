import { ToolFailure } from "@handyweb/core/runtime";

/*
 * JSON to SQL: an array of objects (or one object) becomes rows. The columns
 * are every key in the order it first appears. Nested objects and arrays are
 * written as JSON text, in a JSON column type where the dialect has one.
 */

export type Dialect = "postgresql" | "mysql" | "sqlite" | "sqlserver";

export const DIALECTS: readonly Dialect[] = ["postgresql", "mysql", "sqlite", "sqlserver"];

type Kind = "integer" | "bigint" | "decimal" | "boolean" | "text" | "json";

export interface Column {
    name: string;
    kind: Kind;
    length: number;
    nullable: boolean;
}

export interface SqlOptions {
    dialect: Dialect;
    table: string;
    create: boolean;
    batch: number;
}

export function quoteName(name: string, dialect: Dialect): string {
    if (dialect === "mysql") return `\`${name.replace(/`/g, "``")}\``;
    if (dialect === "sqlserver") return `[${name.replace(/]/g, "]]")}]`;
    return `"${name.replace(/"/g, '""')}"`;
}

function kindOf(value: unknown): Kind | null {
    if (value === null || value === undefined) return null;
    if (typeof value === "boolean") return "boolean";
    if (typeof value === "number") {
        if (!Number.isInteger(value)) return "decimal";
        return Math.abs(value) > 2_147_483_647 ? "bigint" : "integer";
    }
    if (typeof value === "string") return "text";
    return "json";
}

function widen(a: Kind | null, b: Kind | null): Kind | null {
    if (a === null) return b;
    if (b === null || a === b) return a;
    const numbers: Kind[] = ["integer", "bigint", "decimal"];
    if (numbers.includes(a) && numbers.includes(b)) {
        return a === "decimal" || b === "decimal" ? "decimal" : "bigint";
    }
    return a === "json" || b === "json" ? "json" : "text";
}

function sqlType(column: Column, dialect: Dialect): string {
    switch (column.kind) {
        case "integer":
            return "INTEGER";
        case "bigint":
            return dialect === "sqlite" ? "INTEGER" : "BIGINT";
        case "decimal":
            return dialect === "postgresql"
                ? "DOUBLE PRECISION"
                : dialect === "sqlserver"
                  ? "FLOAT"
                  : dialect === "mysql"
                    ? "DOUBLE"
                    : "REAL";
        case "boolean":
            return dialect === "sqlserver" ? "BIT" : dialect === "sqlite" ? "INTEGER" : "BOOLEAN";
        case "json":
            return dialect === "postgresql"
                ? "JSONB"
                : dialect === "mysql"
                  ? "JSON"
                  : dialect === "sqlserver"
                    ? "NVARCHAR(MAX)"
                    : "TEXT";
        default: {
            if (dialect === "postgresql" || dialect === "sqlite") return "TEXT";
            const size = Math.max(column.length, 1);
            if (dialect === "sqlserver")
                return size <= 4000 ? `NVARCHAR(${size})` : "NVARCHAR(MAX)";
            return size <= 255 ? `VARCHAR(${size})` : "TEXT";
        }
    }
}

function stringLiteral(text: string, dialect: Dialect): string {
    let escaped = text.replace(/'/g, "''");
    if (dialect === "mysql") escaped = escaped.replace(/\\/g, "\\\\");
    return dialect === "sqlserver" ? `N'${escaped}'` : `'${escaped}'`;
}

function literal(value: unknown, column: Column, dialect: Dialect): string {
    if (value === null || value === undefined) return "NULL";
    if (column.kind === "json" || (typeof value === "object" && value !== null)) {
        return stringLiteral(JSON.stringify(value), dialect);
    }
    if (typeof value === "boolean") {
        if (column.kind === "text") return stringLiteral(String(value), dialect);
        if (dialect === "sqlserver" || dialect === "sqlite") return value ? "1" : "0";
        return value ? "TRUE" : "FALSE";
    }
    if (typeof value === "number") {
        return column.kind === "text" ? stringLiteral(String(value), dialect) : String(value);
    }
    return stringLiteral(String(value), dialect);
}

export interface SqlResult {
    sql: string;
    columns: Column[];
    rows: number;
}

export function jsonToSql(text: string, options: SqlOptions): SqlResult {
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
    const list = Array.isArray(data) ? data : [data];
    if (
        list.length === 0 ||
        !list.every((row) => row !== null && typeof row === "object" && !Array.isArray(row))
    ) {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "JSON باید یک شیء یا آرایه‌ای از شیءها باشد.",
                en: "The JSON must be an object or an array of objects.",
            },
            "shape",
        );
    }
    const rows = list as Array<Record<string, unknown>>;
    const columns = new Map<string, Column>();
    for (const row of rows) {
        for (const [key, value] of Object.entries(row)) {
            const column = columns.get(key) ?? {
                name: key,
                kind: "text",
                length: 0,
                nullable: false,
            };
            const known = columns.has(key) ? column.kind : null;
            column.kind = widen(known, kindOf(value)) ?? "text";
            if (value === null) column.nullable = true;
            if (typeof value === "string")
                column.length = Math.max(column.length, [...value].length);
            columns.set(key, column);
        }
    }
    for (const column of columns.values()) {
        if (rows.some((row) => !Object.hasOwn(row, column.name))) column.nullable = true;
    }
    const columnList = [...columns.values()];
    const table = quoteName(options.table.trim() || "data", options.dialect);
    const names = columnList.map((column) => quoteName(column.name, options.dialect)).join(", ");
    const parts: string[] = [];
    if (options.create) {
        const lines = columnList.map(
            (column) =>
                `    ${quoteName(column.name, options.dialect)} ${sqlType(column, options.dialect)}${column.nullable ? "" : " NOT NULL"}`,
        );
        parts.push(`CREATE TABLE ${table} (\n${lines.join(",\n")}\n);`);
    }
    const batch = Math.max(1, Math.floor(options.batch));
    for (let start = 0; start < rows.length; start += batch) {
        const values = rows
            .slice(start, start + batch)
            .map(
                (row) =>
                    `    (${columnList.map((column) => literal(row[column.name], column, options.dialect)).join(", ")})`,
            );
        parts.push(`INSERT INTO ${table} (${names}) VALUES\n${values.join(",\n")};`);
    }
    return { sql: parts.join("\n\n"), columns: columnList, rows: rows.length };
}

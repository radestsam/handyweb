import type { Database, SqlJsStatic } from "sql.js";
import { ToolFailure } from "@handyweb/core/runtime";
import { writeTable } from "../csv-editor/logic";

/*
 * Reads an SQLite file with sql.js (SQLite compiled to WebAssembly). The file
 * is copied into the memory of the page and it is never written back: the tool
 * turns on `query_only`, and it has no save or export of the database. A file
 * larger than the limit is refused, because the whole file lives in memory.
 */

/** The largest file that the tool opens. The memory use is about three times the file size. */
export const MAX_BYTES = 50_000_000;
/** The most rows that one query returns. */
export const MAX_ROWS = 1_000;
/** A text cell longer than this is cut when it is shown. */
export const MAX_CELL_CHARS = 2_000;

/** A cell as the page shows it: text, NULL, or a BLOB with its size. */
export type Cell = string | null | { blob: number };

export interface Page {
    columns: string[];
    rows: Cell[][];
    /** More rows exist than the page holds. */
    truncated: boolean;
}

export interface ColumnInfo {
    name: string;
    type: string;
    notNull: boolean;
    primaryKey: boolean;
}

export interface SchemaObject {
    type: "table" | "view" | "index" | "trigger";
    name: string;
    /** The table that an index or a trigger belongs to. */
    table: string;
    sql: string;
}

export interface ObjectInfo {
    columns: ColumnInfo[];
    /** The number of rows, or null for an object that has none (a view can be slow to count). */
    rows: number | null;
}

const HEADER = "SQLite format 3\u0000";

function fail(code: "invalid-input" | "too-large", fa: string, en: string, detail?: string) {
    return new ToolFailure(code, { fa, en }, detail);
}

export function checkFile(bytes: Uint8Array): void {
    if (bytes.length > MAX_BYTES)
        throw fail(
            "too-large",
            `فایل از ${(MAX_BYTES / 1_000_000).toLocaleString("fa-IR")} مگابایت بزرگ‌تر است. کل فایل در حافظه صفحه بارگذاری می‌شود.`,
            `The file is larger than ${MAX_BYTES / 1_000_000} MB. The whole file is loaded into the memory of the page.`,
            "size",
        );
    const head = new TextDecoder("latin1").decode(bytes.subarray(0, 16));
    if (head !== HEADER)
        throw fail(
            "invalid-input",
            "این فایل یک پایگاه‌داده SQLite نیست (یا رمز دارد).",
            "This is not an SQLite database (or it is encrypted).",
            "header",
        );
}

/** Opens the database and turns on query_only, so no statement can change it. */
export function openDatabase(SQL: SqlJsStatic, bytes: Uint8Array): Database {
    checkFile(bytes);
    let db: Database;
    try {
        db = new SQL.Database(bytes);
        db.exec("PRAGMA query_only = ON");
        // A damaged file fails on the first read, not on open.
        db.exec("SELECT count(*) FROM sqlite_master");
    } catch (error) {
        throw fail(
            "invalid-input",
            "فایل SQLite خوانده نشد. شاید آسیب دیده است.",
            "The SQLite file could not be read. It may be damaged.",
            error instanceof Error ? error.message : undefined,
        );
    }
    return db;
}

/** An SQL error with the message of SQLite. The message names the objects of the user's own query. */
function sqlError(error: unknown): ToolFailure {
    if (error instanceof ToolFailure) return error;
    const message = error instanceof Error ? error.message : String(error);
    return new ToolFailure(
        "invalid-input",
        { fa: `خطای SQLite: ${message}`, en: `SQLite error: ${message}` },
        "sql",
    );
}

export function quoteIdentifier(name: string): string {
    return `"${name.replace(/"/g, '""')}"`;
}

function toCell(value: unknown): Cell {
    if (value === null || value === undefined) return null;
    if (value instanceof Uint8Array) return { blob: value.length };
    const text = String(value);
    return Array.from(text).length > MAX_CELL_CHARS
        ? `${Array.from(text).slice(0, MAX_CELL_CHARS).join("")}…`
        : text;
}

/** Lists the tables, views, indexes, and triggers. Internal sqlite_ objects are left out. */
export function readSchema(db: Database): SchemaObject[] {
    const [result] = db.exec(
        "SELECT type, name, tbl_name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY CASE type WHEN 'table' THEN 0 WHEN 'view' THEN 1 WHEN 'index' THEN 2 ELSE 3 END, name",
    );
    return (result?.values ?? []).map(([type, name, table, sql]) => ({
        type: type as SchemaObject["type"],
        name: String(name),
        table: String(table),
        sql: sql === null ? "" : String(sql),
    }));
}

export function describeObject(db: Database, name: string): ObjectInfo {
    try {
        return describe(db, name);
    } catch (error) {
        throw sqlError(error);
    }
}

function describe(db: Database, name: string): ObjectInfo {
    const [info] = db.exec(`PRAGMA table_info(${quoteIdentifier(name)})`);
    const columns = (info?.values ?? []).map((row) => ({
        name: String(row[1]),
        type: String(row[2] ?? ""),
        notNull: row[3] === 1,
        primaryKey: Number(row[5]) > 0,
    }));
    const [count] = db.exec(`SELECT count(*) FROM ${quoteIdentifier(name)}`);
    return { columns, rows: count ? Number(count.values[0]?.[0]) : null };
}

/** Runs one statement and keeps at most `limit` rows. Only the first statement runs. */
export function runStatement(db: Database, sql: string, limit = MAX_ROWS): Page {
    if (sql.trim() === "")
        throw fail("invalid-input", "دستور SQL را بنویسید.", "Type an SQL statement.", "empty");
    let statement;
    try {
        statement = db.prepare(sql);
    } catch (error) {
        throw sqlError(error);
    }
    try {
        const columns = statement.getColumnNames();
        const rows: Cell[][] = [];
        let truncated = false;
        while (statement.step()) {
            if (rows.length >= limit) {
                truncated = true;
                break;
            }
            rows.push(statement.get().map(toCell));
        }
        return { columns, rows, truncated };
    } catch (error) {
        throw sqlError(error);
    } finally {
        statement.free();
    }
}

/** One page of a table or a view. */
export function readPage(db: Database, name: string, offset: number, size: number): Page {
    const page = runStatement(
        db,
        `SELECT * FROM ${quoteIdentifier(name)} LIMIT ${Math.max(0, Math.floor(size)) + 1} OFFSET ${Math.max(0, Math.floor(offset))}`,
        size,
    );
    return page;
}

/** The page as CSV. NULL is an empty field, and a BLOB is a note with its size. */
export function pageToCsv(page: Page): string {
    return writeTable(
        [
            page.columns,
            ...page.rows.map((row) =>
                row.map((cell) =>
                    cell === null
                        ? ""
                        : typeof cell === "string"
                          ? cell
                          : `[BLOB ${cell.blob} bytes]`,
                ),
            ),
        ],
        ",",
    );
}

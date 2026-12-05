import initSqlJs from "sql.js";
import type { Database, SqlJsStatic } from "sql.js";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    describeObject,
    openDatabase,
    readPage,
    readSchema,
    runStatement,
    type ObjectInfo,
    type Page,
    type SchemaObject,
} from "./logic";

/*
 * The SQLite engine runs in this worker, so a slow query cannot freeze the
 * page, and the page can stop it by ending the worker. The WebAssembly file
 * comes from this site.
 */

export type Request =
    | { type: "open"; bytes: Uint8Array }
    | { type: "describe"; name: string }
    | { type: "page"; name: string; offset: number; size: number }
    | { type: "query"; sql: string };

export type Response =
    | { type: "open"; schema: SchemaObject[] }
    | { type: "describe"; info: ObjectInfo }
    | { type: "page"; page: Page }
    | { type: "query"; page: Page };

export interface Message {
    id: number;
    request: Request;
}

export type Reply =
    { id: number; ok: true; value: Response } | { id: number; ok: false; error: ToolError };

let SQL: SqlJsStatic | undefined;
let db: Database | undefined;

const engine = async (): Promise<SqlJsStatic> =>
    (SQL ??= await initSqlJs({
        locateFile: () => new URL("sql.js/dist/sql-wasm-browser.wasm", import.meta.url).href,
    }));

async function handle(request: Request): Promise<Response> {
    if (request.type === "open") {
        db?.close();
        db = openDatabase(await engine(), request.bytes);
        return { type: "open", schema: readSchema(db) };
    }
    if (!db) throw new Error("No database is open.");
    if (request.type === "describe")
        return { type: "describe", info: describeObject(db, request.name) };
    if (request.type === "page")
        return { type: "page", page: readPage(db, request.name, request.offset, request.size) };
    return { type: "query", page: runStatement(db, request.sql) };
}

self.addEventListener("message", (event: MessageEvent<Message>) => {
    const { id, request } = event.data;
    handle(request).then(
        (value) => self.postMessage({ id, ok: true, value } satisfies Reply),
        (error: unknown) =>
            self.postMessage({ id, ok: false, error: toToolError(error) } satisfies Reply),
    );
});

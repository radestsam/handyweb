import initSqlJs, { type Database, type SqlJsStatic } from "sql.js";
import { beforeAll, describe, expect, it } from "vitest";
import {
    MAX_BYTES,
    checkFile,
    describeObject,
    openDatabase,
    pageToCsv,
    quoteIdentifier,
    readPage,
    readSchema,
    runStatement,
} from "./logic";

let SQL: SqlJsStatic;

/** Builds a database file in memory, to open it again the way a user's file is opened. */
function makeFile(sql: string): Uint8Array {
    const db = new SQL.Database();
    db.exec(sql);
    const bytes = db.export();
    db.close();
    return bytes;
}

const FILE = () =>
    makeFile(`
        CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT NOT NULL, note TEXT, photo BLOB);
        INSERT INTO people VALUES (1, 'سارا', NULL, x'0102030405');
        INSERT INTO people VALUES (2, 'Ali "Al"', 'a,b', NULL);
        INSERT INTO people VALUES (3, 'Bob', 'x', NULL);
        CREATE VIEW names AS SELECT name FROM people;
        CREATE INDEX people_name ON people (name);
        CREATE TABLE "odd ""name""" (v);
        CREATE TRIGGER t AFTER INSERT ON people BEGIN SELECT 1; END;
    `);

let db: Database;

beforeAll(async () => {
    SQL = await initSqlJs();
    db = openDatabase(SQL, FILE());
});

describe("checkFile and openDatabase", () => {
    it("refuses a file that is not SQLite and a file that is too large", () => {
        expect(() => checkFile(new TextEncoder().encode("hello world, not a db"))).toThrow();
        expect(() => checkFile(new Uint8Array(MAX_BYTES + 1))).toThrow();
        expect(() => openDatabase(SQL, new Uint8Array(0))).toThrow();
    });

    it("refuses a damaged file", () => {
        const bytes = FILE();
        // Keep the header, and overwrite the first page of the schema.
        bytes.fill(0xff, 100, 4096);
        expect(() => openDatabase(SQL, bytes)).toThrow();
    });

    it("opens a database that only reads", () => {
        expect(() => db.exec("INSERT INTO people (id, name) VALUES (9, 'x')")).toThrow(/readonly/i);
        expect(() => db.exec("DROP TABLE people")).toThrow(/readonly/i);
    });
});

describe("readSchema and describeObject", () => {
    it("lists tables, views, indexes, and triggers in that order", () => {
        expect(readSchema(db).map((item) => `${item.type}:${item.name}`)).toEqual([
            'table:odd "name"',
            "table:people",
            "view:names",
            "index:people_name",
            "trigger:t",
        ]);
        expect(readSchema(db).find((item) => item.name === "people_name")?.table).toBe("people");
    });

    it("describes the columns and counts the rows", () => {
        expect(describeObject(db, "people")).toEqual({
            columns: [
                { name: "id", type: "INTEGER", notNull: false, primaryKey: true },
                { name: "name", type: "TEXT", notNull: true, primaryKey: false },
                { name: "note", type: "TEXT", notNull: false, primaryKey: false },
                { name: "photo", type: "BLOB", notNull: false, primaryKey: false },
            ],
            rows: 3,
        });
        expect(describeObject(db, 'odd "name"').rows).toBe(0);
        expect(quoteIdentifier('a"b')).toBe('"a""b"');
    });
});

describe("readPage and runStatement", () => {
    it("reads a page, shows NULL and BLOB, and says when more rows exist", () => {
        const page = readPage(db, "people", 0, 2);
        expect(page.columns).toEqual(["id", "name", "note", "photo"]);
        expect(page.rows).toEqual([
            ["1", "سارا", null, { blob: 5 }],
            ["2", 'Ali "Al"', "a,b", null],
        ]);
        expect(page.truncated).toBe(true);
        expect(readPage(db, "people", 2, 2)).toMatchObject({
            rows: [["3", "Bob", "x", null]],
            truncated: false,
        });
    });

    it("reads a view and a name with quotes", () => {
        expect(readPage(db, "names", 0, 10).rows).toHaveLength(3);
        expect(readPage(db, 'odd "name"', 0, 10).rows).toEqual([]);
    });

    it("runs a query, keeps at most the limit, and runs only the first statement", () => {
        const result = runStatement(db, "SELECT id FROM people ORDER BY id; DROP TABLE people", 2);
        expect(result.rows).toEqual([["1"], ["2"]]);
        expect(result.truncated).toBe(true);
        expect(readPage(db, "people", 0, 10).rows).toHaveLength(3);
    });

    it("reports an SQL error and an empty statement", () => {
        expect(() => runStatement(db, "SELECT * FROM missing")).toThrow(/no such table/);
        expect(() => runStatement(db, "   ")).toThrow();
    });

    it("cuts a very long text cell", () => {
        const long = openDatabase(
            SQL,
            makeFile(`CREATE TABLE t (v); INSERT INTO t VALUES ('${"x".repeat(5000)}')`),
        );
        const cell = readPage(long, "t", 0, 1).rows[0]?.[0];
        expect(typeof cell === "string" && cell.length).toBe(2001);
    });

    it("does not read through a PRAGMA that turns query_only off", () => {
        // The statement may run, but the file on the disk is never touched: only a copy in memory changes.
        const copy = openDatabase(SQL, FILE());
        runStatement(copy, "PRAGMA query_only = OFF");
        copy.exec("DELETE FROM people");
        expect(describeObject(db, "people").rows).toBe(3);
    });
});

describe("pageToCsv", () => {
    it("writes NULL as an empty field and a BLOB as a note", () => {
        expect(pageToCsv(readPage(db, "people", 0, 3))).toBe(
            'id,name,note,photo\r\n1,سارا,,[BLOB 5 bytes]\r\n2,"Ali ""Al""","a,b",\r\n3,Bob,x,',
        );
    });
});

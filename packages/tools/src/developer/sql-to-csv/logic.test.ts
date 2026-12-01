import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { readInserts, tableToCsv } from "./logic";

const dump = `
-- MySQL dump
CREATE TABLE \`users\` (\`id\` int, \`name\` text);
/* data */
INSERT INTO \`users\` (\`id\`, \`name\`, \`note\`) VALUES (1,'O\\'Brien','a, b'),(2,'سارا',NULL);
INSERT IGNORE INTO users VALUES (3, 'it''s', 'x;y');
UPDATE users SET name = 'x' WHERE id = 1;
INSERT INTO [dbo].[orders] ([id], [total]) VALUES (7, -12.5e2), (8, NOW());
`;

describe("readInserts", () => {
    it("reads rows, names, escapes, and NULL, and skips other statements", () => {
        const tables = readInserts(dump, { backslash: true });
        expect(tables.map((t) => t.name)).toEqual(["users", "dbo.orders"]);
        expect(tables[0]).toEqual({
            name: "users",
            columns: ["id", "name", "note"],
            rows: [
                ["1", "O'Brien", "a, b"],
                ["2", "سارا", null],
                ["3", "it's", "x;y"],
            ],
        });
        expect(tables[1]?.rows).toEqual([
            ["7", "-12.5e2"],
            ["8", "NOW()"],
        ]);
    });

    it("reads PostgreSQL forms without backslash escapes", () => {
        const tables = readInserts(
            `INSERT INTO "public"."t" ("a b", "c") VALUES (E'x', TRUE), ('c:\\dir', false);`,
            { backslash: false },
        );
        expect(tables[0]).toEqual({
            name: "public.t",
            columns: ["a b", "c"],
            rows: [
                ["x", "true"],
                ["c:\\dir", "false"],
            ],
        });
    });

    it("skips INSERT … SELECT", () => {
        expect(
            readInserts("INSERT INTO a SELECT * FROM b; INSERT INTO c VALUES (1);", {
                backslash: false,
            }).map((t) => t.name),
        ).toEqual(["c"]);
    });

    it("rejects an open string", () => {
        expect(() => readInserts("INSERT INTO a VALUES ('x);", { backslash: false })).toThrow(
            ToolFailure,
        );
    });
});

describe("tableToCsv", () => {
    it("writes a header and quotes cells", () => {
        expect(tableToCsv({ name: "t", columns: ["a"], rows: [["1", "x, y"], [null]] }, "")).toBe(
            'a,column2\r\n1,"x, y"\r\n,',
        );
        expect(tableToCsv({ name: "t", columns: ["a"], rows: [[null]] }, "NULL")).toBe("a\r\nNULL");
    });
});

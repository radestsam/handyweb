import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { jsonToSql, quoteName, type SqlOptions } from "./logic";

const base: SqlOptions = { dialect: "postgresql", table: "users", create: true, batch: 500 };

describe("quoteName", () => {
    it("quotes for each dialect", () => {
        expect(quoteName("a b", "postgresql")).toBe('"a b"');
        expect(quoteName("a`b", "mysql")).toBe("`a``b`");
        expect(quoteName("a]", "sqlserver")).toBe("[a]]]");
    });
});

describe("jsonToSql", () => {
    const json = JSON.stringify([
        { id: 1, name: "O'Brien", score: 12.5, admin: true, tags: ["a"] },
        { id: 3_000_000_000, name: "سارا", score: 7, admin: null },
    ]);

    it("writes CREATE TABLE and INSERT for PostgreSQL", () => {
        expect(jsonToSql(json, base).sql).toBe(`CREATE TABLE "users" (
    "id" BIGINT NOT NULL,
    "name" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "admin" BOOLEAN,
    "tags" JSONB
);

INSERT INTO "users" ("id", "name", "score", "admin", "tags") VALUES
    (1, 'O''Brien', 12.5, TRUE, '["a"]'),
    (3000000000, 'سارا', 7, NULL, NULL);`);
    });

    it("writes SQL Server and MySQL values in their own way", () => {
        const server = jsonToSql(json, { ...base, dialect: "sqlserver", create: false }).sql;
        expect(server).toContain(`(1, N'O''Brien', 12.5, 1, N'["a"]')`);
        expect(jsonToSql('{"p":"a\\\\b"}', { ...base, dialect: "mysql", create: false }).sql).toBe(
            "INSERT INTO `users` (`p`) VALUES\n    ('a\\\\b');",
        );
    });

    it("makes mixed columns text, and accepts one object", () => {
        const result = jsonToSql('[{"v":1},{"v":"x"},{"v":true}]', {
            ...base,
            create: false,
            dialect: "sqlite",
        });
        expect(result.columns[0]?.kind).toBe("text");
        expect(result.sql).toBe(
            "INSERT INTO \"users\" (\"v\") VALUES\n    ('1'),\n    ('x'),\n    ('true');",
        );
        expect(jsonToSql('{"a":1}', base).rows).toBe(1);
    });

    it("splits rows into batches", () => {
        const rows = JSON.stringify(Array.from({ length: 5 }, (_, i) => ({ i })));
        expect(
            jsonToSql(rows, { ...base, create: false, batch: 2 }).sql.match(/INSERT/g),
        ).toHaveLength(3);
    });

    it("rejects invalid JSON and other shapes", () => {
        expect(() => jsonToSql("{", base)).toThrow(ToolFailure);
        expect(() => jsonToSql("[1, 2]", base)).toThrow(ToolFailure);
        expect(() => jsonToSql("[]", base)).toThrow(ToolFailure);
    });
});

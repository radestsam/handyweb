import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { csvToSql, inferColumn, quoteName, sqlType, type SqlOptions } from "./logic";

const base: SqlOptions = {
    dialect: "postgresql",
    table: "users",
    create: true,
    batch: 500,
    emptyAsNull: true,
};

describe("inferColumn", () => {
    it("finds the narrowest type", () => {
        expect(inferColumn("a", ["1", "-20", ""]).kind).toBe("integer");
        expect(inferColumn("a", ["1", "3000000000"]).kind).toBe("bigint");
        expect(inferColumn("a", ["1.5", "-20.125"])).toMatchObject({
            kind: "decimal",
            precision: 5,
            scale: 3,
        });
        expect(inferColumn("a", ["true", "FALSE"]).kind).toBe("boolean");
        expect(inferColumn("a", ["2026-11-30"]).kind).toBe("date");
        expect(inferColumn("a", ["2026-11-30 10:00", "2026-11-30"]).kind).toBe("timestamp");
        expect(inferColumn("a", ["007", "12"]).kind).toBe("text");
        expect(inferColumn("a", ["12345678901234567890"]).kind).toBe("text");
        expect(inferColumn("a", ["", ""])).toMatchObject({ kind: "text", nullable: true });
    });
});

describe("dialects", () => {
    it("quote names", () => {
        expect(quoteName('a"b', "postgresql")).toBe('"a""b"');
        expect(quoteName("a`b", "mysql")).toBe("`a``b`");
        expect(quoteName("a]b", "sqlserver")).toBe("[a]]b]");
    });

    it("name types", () => {
        const text = inferColumn("t", ["x".repeat(300)]);
        expect(sqlType(text, "mysql")).toBe("TEXT");
        expect(sqlType(inferColumn("t", ["abc"]), "mysql")).toBe("VARCHAR(3)");
        expect(sqlType(inferColumn("t", ["abc"]), "sqlserver")).toBe("NVARCHAR(3)");
        expect(sqlType(inferColumn("b", ["true"]), "sqlserver")).toBe("BIT");
        expect(sqlType(inferColumn("d", ["2026-01-01 10:00"]), "mysql")).toBe("DATETIME");
    });
});

describe("csvToSql", () => {
    const csv = "id,name,score,active,joined\n1,O'Brien,12.5,true,2026-11-30\n2,سارا,,false,\n";

    it("writes CREATE TABLE and INSERT for PostgreSQL", () => {
        expect(csvToSql(csv, base).sql).toBe(`CREATE TABLE "users" (
    "id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "score" DECIMAL(3, 1),
    "active" BOOLEAN NOT NULL,
    "joined" DATE
);

INSERT INTO "users" ("id", "name", "score", "active", "joined") VALUES
    (1, 'O''Brien', 12.5, TRUE, '2026-11-30'),
    (2, 'سارا', NULL, FALSE, NULL);`);
    });

    it("writes SQL Server and MySQL values in their own way", () => {
        const server = csvToSql(csv, { ...base, dialect: "sqlserver", create: false }).sql;
        expect(server).toContain("(1, N'O''Brien', 12.5, 1, N'2026-11-30')");
        const mysql = csvToSql("p\na\\b\n", { ...base, dialect: "mysql", create: false }).sql;
        expect(mysql).toBe("INSERT INTO `users` (`p`) VALUES\n    ('a\\\\b');");
    });

    it("splits rows into batches and names unnamed and repeated columns", () => {
        const result = csvToSql("a,,A\n1,2,3\n4,5,6\n7,8,9", { ...base, create: false, batch: 2 });
        expect(result.columns.map((c) => c.name)).toEqual(["a", "column2", "A_2"]);
        expect(result.sql.match(/INSERT INTO/g)).toHaveLength(2);
        expect(result.rows).toBe(3);
    });

    it("writes '' for empty text when asked", () => {
        expect(
            csvToSql("n,m\nx,1\n,2", { ...base, create: false, emptyAsNull: false }).sql,
        ).toContain("('', 2)");
    });

    it("rejects CSV without a header", () => {
        expect(() => csvToSql("", base)).toThrow(ToolFailure);
    });
});

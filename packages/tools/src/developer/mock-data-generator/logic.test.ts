import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { createRandom, FIELD_TYPES, formatRows, generateRows, type MockSpec } from "./logic";

const spec: MockSpec = {
    fields: [
        { name: "id", type: "id" },
        { name: "name", type: "fullName" },
        { name: "email", type: "email" },
        { name: "age", type: "integer", min: 18, max: 65 },
        { name: "active", type: "boolean" },
    ],
    rows: 50,
    language: "fa",
    seed: 42,
};

describe("createRandom", () => {
    it("gives the same numbers for the same seed", () => {
        const a = createRandom(7);
        const b = createRandom(7);
        const c = createRandom(8);
        const first = [a(), a(), a()];
        expect([b(), b(), b()]).toEqual(first);
        expect(c()).not.toBe(first[0]);
        expect(first.every((n) => n >= 0 && n < 1)).toBe(true);
    });
});

describe("generateRows", () => {
    it("makes the same rows for the same seed", () => {
        expect(generateRows(spec)).toEqual(generateRows(spec));
        expect(generateRows({ ...spec, seed: 43 })).not.toEqual(generateRows(spec));
    });

    it("keeps values in range and in shape", () => {
        const rows = generateRows(spec);
        expect(rows).toHaveLength(50);
        expect(rows.map((row) => row["id"])).toEqual(Array.from({ length: 50 }, (_, i) => i + 1));
        for (const row of rows) {
            expect(row["age"]).toBeGreaterThanOrEqual(18);
            expect(row["age"]).toBeLessThanOrEqual(65);
            expect(row["email"]).toMatch(/^[a-z]+\.[a-z]+\d{1,2}@example\.com$/);
            expect(String(row["name"])).toMatch(/^[؀-ۿ‌]+ [؀-ۿ‌]+$/);
            expect(typeof row["active"]).toBe("boolean");
        }
    });

    it("makes every field type in both languages", () => {
        for (const language of ["fa", "en"] as const) {
            const [row] = generateRows({
                fields: FIELD_TYPES.map((type) => ({ name: type, type })),
                rows: 1,
                language,
                seed: 1,
            });
            expect(Object.keys(row ?? {})).toEqual([...FIELD_TYPES]);
            expect(row?.["uuid"]).toMatch(
                /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
            );
            expect(row?.["date"]).toMatch(/^20(1[5-9]|2[0-6])-\d{2}-\d{2}$/);
            expect(row?.["phone"]).toMatch(language === "fa" ? /^0900\d{7}$/ : /^\+1-555-01\d{2}$/);
        }
    });

    it("rejects a bad row count and no named fields", () => {
        expect(() => generateRows({ ...spec, rows: 0 })).toThrow(ToolFailure);
        expect(() => generateRows({ ...spec, rows: 10_001 })).toThrow(ToolFailure);
        expect(() => generateRows({ ...spec, fields: [{ name: " ", type: "id" }] })).toThrow(
            ToolFailure,
        );
    });
});

describe("formatRows", () => {
    const rows = [
        { id: 1, name: "O'Brien, Sara", ok: true },
        { id: 2, name: "علی", ok: false },
    ];

    it("writes JSON", () => {
        expect(JSON.parse(formatRows(rows, "json"))).toEqual(rows);
    });

    it("writes CSV with quotes where needed", () => {
        expect(formatRows(rows, "csv")).toBe(
            'id,name,ok\r\n1,"O\'Brien, Sara",true\r\n2,علی,false',
        );
    });

    it("writes one SQL INSERT with escaped strings", () => {
        expect(formatRows(rows, "sql", "users")).toBe(
            `INSERT INTO "users" ("id", "name", "ok") VALUES\n    (1, 'O''Brien, Sara', TRUE),\n    (2, 'علی', FALSE);`,
        );
    });
});

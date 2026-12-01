import { ToolFailure } from "@handyweb/core/runtime";
import * as data from "./data";

/*
 * Synthetic rows for tests and demos. A seeded generator (mulberry32) makes
 * the same rows for the same seed, so a data set can be made again. The data
 * is not random enough for secrets, and it is not meant to be.
 */

export type FieldType =
    | "id"
    | "uuid"
    | "firstName"
    | "lastName"
    | "fullName"
    | "email"
    | "phone"
    | "city"
    | "address"
    | "company"
    | "integer"
    | "decimal"
    | "boolean"
    | "date"
    | "word"
    | "sentence";

export const FIELD_TYPES: readonly FieldType[] = [
    "id",
    "uuid",
    "firstName",
    "lastName",
    "fullName",
    "email",
    "phone",
    "city",
    "address",
    "company",
    "integer",
    "decimal",
    "boolean",
    "date",
    "word",
    "sentence",
];

export interface Field {
    name: string;
    type: FieldType;
    /** For integer and decimal. */
    min?: number;
    max?: number;
}

export type DataLanguage = "fa" | "en";
export type Format = "json" | "csv" | "sql";

export interface MockSpec {
    fields: Field[];
    rows: number;
    language: DataLanguage;
    seed: number;
}

export const MAX_ROWS = 10_000;

type Value = string | number | boolean;
export type Row = Record<string, Value>;

interface Person {
    first: string;
    last: string;
    latinFirst: string;
    latinLast: string;
}

/** mulberry32: a small, fast PRNG with a 32-bit state. */
export function createRandom(seed: number): () => number {
    let state = seed >>> 0;
    return () => {
        state = (state + 0x6d2b79f5) >>> 0;
        let t = state;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

function fail(fa: string, en: string, detail: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

export function generateRows(spec: MockSpec): Row[] {
    if (!Number.isInteger(spec.rows) || spec.rows < 1 || spec.rows > MAX_ROWS) {
        throw fail(
            `شمار سطرها باید از ۱ تا ${MAX_ROWS.toLocaleString("fa-IR")} باشد.`,
            `The number of rows must be 1 to ${MAX_ROWS.toLocaleString("en")}.`,
            "rows",
        );
    }
    const fields = spec.fields.filter((field) => field.name.trim() !== "");
    if (fields.length === 0) {
        throw fail(
            "دست‌کم یک فیلد با نام لازم است.",
            "Add at least one field with a name.",
            "fields",
        );
    }
    const random = createRandom(spec.seed);
    const int = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
    const pick = <T>(list: readonly T[]): T => list[int(0, list.length - 1)] as T;
    const fa = spec.language === "fa";

    const value = (field: Field, index: number, person: Person): Value => {
        switch (field.type) {
            case "id":
                return index + 1;
            case "uuid": {
                const hex = Array.from({ length: 32 }, () => int(0, 15).toString(16));
                hex[12] = "4";
                hex[16] = (8 + int(0, 3)).toString(16);
                const s = hex.join("");
                return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`;
            }
            case "firstName":
                return person.first;
            case "lastName":
                return person.last;
            case "fullName":
                return `${person.first} ${person.last}`;
            case "email":
                return `${person.latinFirst}.${person.latinLast}${int(1, 99)}@example.com`;
            case "phone":
                // 0900 is not a mobile prefix in Iran, and 555-01xx is reserved for fiction in North America.
                return fa
                    ? `0900${String(int(0, 9_999_999)).padStart(7, "0")}`
                    : `+1-555-01${String(int(0, 99)).padStart(2, "0")}`;
            case "city":
                return pick(fa ? data.PERSIAN_CITIES : data.ENGLISH_CITIES);
            case "address":
                return fa
                    ? `${pick(data.PERSIAN_CITIES)}، ${pick(data.PERSIAN_STREETS)}، پلاک ${int(1, 250)}`
                    : `${int(1, 999)} ${pick(data.ENGLISH_STREETS)}, ${pick(data.ENGLISH_CITIES)}`;
            case "company":
                return pick(fa ? data.PERSIAN_COMPANIES : data.ENGLISH_COMPANIES);
            case "integer": {
                const min = Math.ceil(Math.min(field.min ?? 0, field.max ?? 1000));
                const max = Math.floor(Math.max(field.min ?? 0, field.max ?? 1000));
                return int(min, max);
            }
            case "decimal": {
                const min = Math.min(field.min ?? 0, field.max ?? 1000);
                const max = Math.max(field.min ?? 0, field.max ?? 1000);
                return Math.round((min + random() * (max - min)) * 100) / 100;
            }
            case "boolean":
                return random() < 0.5;
            case "date": {
                // A day from 2015-01-01 to 2026-12-31, in ISO form.
                const start = Date.UTC(2015, 0, 1);
                const days = Math.floor((Date.UTC(2026, 11, 31) - start) / 86_400_000);
                return new Date(start + int(0, days) * 86_400_000).toISOString().slice(0, 10);
            }
            case "word":
                return pick(fa ? data.PERSIAN_WORDS : data.ENGLISH_WORDS);
            case "sentence": {
                const words = Array.from({ length: int(4, 9) }, () =>
                    pick(fa ? data.PERSIAN_WORDS : data.ENGLISH_WORDS),
                );
                const text = words.join(" ");
                return fa ? `${text}.` : `${text[0]?.toUpperCase()}${text.slice(1)}.`;
            }
        }
    };

    const rows: Row[] = [];
    for (let i = 0; i < spec.rows; i++) {
        // One person for each row, so the name and the email agree.
        const [first, latinFirst] = fa
            ? pick(data.PERSIAN_FIRST)
            : ([pick(data.ENGLISH_FIRST), ""] as const);
        const [last, latinLast] = fa
            ? pick(data.PERSIAN_LAST)
            : ([pick(data.ENGLISH_LAST), ""] as const);
        const person: Person = {
            first,
            last,
            latinFirst: (latinFirst || first).toLowerCase(),
            latinLast: (latinLast || last).toLowerCase(),
        };
        const row: Row = {};
        for (const field of fields) row[field.name.trim()] = value(field, i, person);
        rows.push(row);
    }
    return rows;
}

function csvCell(value: Value): string {
    const text = String(value);
    return /[",\r\n]/.test(text) || /^\s|\s$/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function sqlIdentifier(name: string): string {
    return `"${name.replace(/"/g, '""')}"`;
}

function sqlValue(value: Value): string {
    if (typeof value === "number") return String(value);
    if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
    return `'${value.replace(/'/g, "''")}'`;
}

export function formatRows(rows: Row[], format: Format, table = "mock_data"): string {
    if (format === "json") return JSON.stringify(rows, null, 2);
    const columns = Object.keys(rows[0] ?? {});
    if (format === "csv") {
        return [
            columns.map(csvCell).join(","),
            ...rows.map((row) => columns.map((column) => csvCell(row[column] as Value)).join(",")),
        ].join("\r\n");
    }
    const head = `INSERT INTO ${sqlIdentifier(table || "mock_data")} (${columns.map(sqlIdentifier).join(", ")}) VALUES`;
    const values = rows.map(
        (row) => `    (${columns.map((column) => sqlValue(row[column] as Value)).join(", ")})`,
    );
    return `${head}\n${values.join(",\n")};`;
}

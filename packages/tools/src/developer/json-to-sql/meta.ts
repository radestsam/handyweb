import type { ToolDefinition } from "@handyweb/core";

export const jsonToSqlMeta: ToolDefinition = {
    id: "json-to-sql",
    slug: "json-to-sql",
    aliases: ["json-to-insert", "json-sql-converter", "json-to-mysql", "json-to-postgresql"],
    category: "developer",
    alsoIn: [],
    related: ["json-csv", "sql-formatter", "json-formatter"],
    tags: ["json", "sql", "insert", "database"],
    title: { fa: "تبدیل JSON به SQL", en: "JSON to SQL Converter" },
    seoTitle: {
        fa: "تبدیل JSON به SQL: دستور INSERT و CREATE TABLE",
        en: "JSON to SQL Converter: INSERT and CREATE TABLE",
    },
    description: {
        fa: "آرایه JSON را به دستورهای INSERT و CREATE TABLE برای MySQL، PostgreSQL، SQLite یا SQL Server تبدیل کنید. کلیدها ستون می‌شوند و داده تو در تو به JSON.",
        en: "Turn a JSON array into INSERT and CREATE TABLE statements for MySQL, PostgreSQL, SQLite, or SQL Server. Keys become columns and nested data becomes JSON.",
    },
    keywords: {
        fa: ["تبدیل json به sql", "json به insert", "وارد کردن json به mysql"],
        en: [
            "json to sql",
            "json to sql insert",
            "json to mysql",
            "json to postgresql",
            "import json into sql",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["text", "file"],
    limits: { maxInputBytes: 10_000_000 },
    limitations: {
        fa: "هر کلید یک ستون می‌شود. شیء و آرایه درونی به متن JSON (یا JSONB و JSON در PostgreSQL و MySQL) تبدیل می‌شوند. ستونی با نوع‌های گوناگون متن می‌شود. SQL اجرا نمی‌شود.",
        en: "Each key becomes a column. Nested objects and arrays become JSON text (JSONB or JSON in PostgreSQL and MySQL). A column with mixed types becomes text. The SQL is not run.",
    },
    guide: {
        steps: [
            {
                fa: "پایگاه داده و نام جدول را برگزینید.",
                en: "Choose the database and the table name.",
            },
            { fa: "آرایه JSON را بچسبانید.", en: "Paste the JSON array." },
            {
                fa: "SQL را بخوانید و کپی یا دانلود کنید.",
                en: "Read the SQL, and copy or download it.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "کلیدی که در برخی شیءها نیست چه می‌شود؟",
                    en: "What about a key that some objects lack?",
                },
                answer: {
                    fa: "ستون آن NULL می‌پذیرد و در آن سطرها NULL نوشته می‌شود.",
                    en: "Its column allows NULL, and those rows get NULL.",
                },
            },
        ],
    },
    example: '[{"id":1,"name":"Sara","admin":true},{"id":2,"name":"Ali","admin":false}]',
};

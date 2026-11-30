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
        fa: "تبدیل JSON به SQL با CREATE TABLE و INSERT",
        en: "JSON to SQL Converter: CREATE TABLE and INSERT",
    },
    description: {
        fa: "یک آرایه JSON از شیءها را به دستورهای CREATE TABLE و INSERT برای PostgreSQL، MySQL، SQLite یا SQL Server تبدیل کنید.",
        en: "Convert a JSON array of objects into CREATE TABLE and INSERT statements for PostgreSQL, MySQL, SQLite, or SQL Server.",
    },
    keywords: {
        fa: ["تبدیل json به sql", "json به insert", "وارد کردن json به mysql"],
        en: ["json to sql", "json to insert statements", "json to mysql", "json to postgresql"],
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

import type { ToolDefinition } from "@handyweb/core";

export const sqlToCsvMeta: ToolDefinition = {
    id: "sql-to-csv",
    slug: "sql-to-csv",
    aliases: ["sql-insert-to-csv", "sql-dump-to-csv", "insert-to-csv"],
    category: "developer",
    alsoIn: [],
    related: ["sql-formatter", "json-csv"],
    tags: ["sql", "csv", "insert", "dump"],
    title: { fa: "تبدیل SQL به CSV", en: "SQL to CSV Converter" },
    seoTitle: {
        fa: "تبدیل SQL به CSV: خواندن دستورهای INSERT",
        en: "SQL to CSV Converter for INSERT Statements",
    },
    description: {
        fa: "سطرهای دستورهای INSERT یک فایل SQL (مانند خروجی mysqldump) را بخوانید و هر جدول را به CSV تبدیل کنید، بی آنکه SQL اجرا شود.",
        en: "Read the rows of the INSERT statements of a SQL file (such as a mysqldump file), and turn each table into CSV, without running any SQL.",
    },
    keywords: {
        fa: ["تبدیل sql به csv", "insert به csv", "خروجی mysqldump به csv"],
        en: ["sql to csv", "sql insert to csv", "sql dump to csv", "mysqldump to csv"],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["text", "file"],
    limits: { maxInputBytes: 20_000_000 },
    limitations: {
        fa: "تنها INSERT … VALUES. دستورهای دیگر، INSERT … SELECT و COPY در PostgreSQL خوانده نمی‌شوند. اگر INSERT نام ستون‌ها را نداشته باشد، ستون‌ها شماره می‌گیرند.",
        en: "INSERT … VALUES only. Other statements, INSERT … SELECT, and PostgreSQL COPY are not read. If an INSERT has no column names, the columns are numbered.",
    },
    guide: {
        steps: [
            { fa: "SQL را بچسبانید.", en: "Paste the SQL." },
            { fa: "در صورت نیاز جدول را برگزینید.", en: "Choose the table if necessary." },
            { fa: "CSV را کپی یا دانلود کنید.", en: "Copy or download the CSV." },
        ],
        faq: [
            {
                question: { fa: "SQL من اجرا می‌شود؟", en: "Is my SQL run?" },
                answer: {
                    fa: "نه. ابزار تنها متن دستورها را می‌خواند. هیچ پایگاه داده‌ای در کار نیست.",
                    en: "No. The tool only reads the text of the statements. No database is involved.",
                },
            },
        ],
    },
    example: "INSERT INTO users (id, name) VALUES (1, 'Sara'), (2, 'Ali');",
};

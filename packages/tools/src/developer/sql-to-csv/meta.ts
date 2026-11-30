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
        fa: "تبدیل SQL به CSV: خروجی گرفتن از INSERT",
        en: "SQL to CSV Converter for INSERT Statements",
    },
    description: {
        fa: "فایل SQL یا خروجی mysqldump را بچسبانید و داده دستورهای INSERT هر جدول را به CSV برای اکسل بگیرید. هیچ SQLی اجرا نمی‌شود.",
        en: "Paste a SQL file or a mysqldump export and get the data in its INSERT statements as CSV for Excel, one table at a time. No SQL is run.",
    },
    keywords: {
        fa: ["تبدیل sql به csv", "تبدیل sql به اکسل", "خروجی mysqldump به csv"],
        en: [
            "sql to csv",
            "sql insert to csv",
            "mysqldump to csv",
            "sql to excel",
            "convert sql dump to csv",
        ],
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

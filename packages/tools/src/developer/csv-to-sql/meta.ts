import type { ToolDefinition } from "@handyweb/core";

export const csvToSqlMeta: ToolDefinition = {
    id: "csv-to-sql",
    slug: "csv-to-sql",
    aliases: ["csv-to-insert", "csv-sql-converter", "csv-to-mysql", "csv-to-postgresql"],
    category: "developer",
    alsoIn: [],
    related: ["json-csv", "sql-formatter"],
    tags: ["csv", "sql", "insert", "database"],
    title: { fa: "تبدیل CSV به SQL", en: "CSV to SQL Converter" },
    seoTitle: {
        fa: "تبدیل CSV به SQL: دستور INSERT و CREATE TABLE",
        en: "CSV to SQL Converter: INSERT and CREATE TABLE",
    },
    description: {
        fa: "فایل CSV را به دستورهای INSERT و CREATE TABLE برای MySQL، PostgreSQL، SQLite یا SQL Server تبدیل کنید. نوع ستون‌ها از روی داده حدس زده می‌شود.",
        en: "Turn a CSV file into INSERT and CREATE TABLE statements for MySQL, PostgreSQL, SQLite, or SQL Server. Column types are guessed from your data.",
    },
    keywords: {
        fa: [
            "تبدیل csv به sql",
            "وارد کردن csv به mysql",
            "csv به insert",
            "ایمپورت اکسل به دیتابیس",
        ],
        en: [
            "csv to sql",
            "csv to sql insert",
            "import csv to mysql",
            "csv to postgresql",
            "csv to sqlite",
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
        fa: "نوع‌ها از همین داده حدس زده می‌شوند: عدد درست، اعشاری، بولی، تاریخ، زمان یا متن. کلید اصلی و نمایه ساخته نمی‌شود. SQL اجرا نمی‌شود.",
        en: "The types are guessed from this data: integer, decimal, boolean, date, timestamp, or text. No primary key or index is made. The SQL is not run.",
    },
    guide: {
        steps: [
            {
                fa: "پایگاه داده و نام جدول را برگزینید.",
                en: "Choose the database and the table name.",
            },
            { fa: "CSV را با سطر سرستون بچسبانید.", en: "Paste the CSV with its header row." },
            {
                fa: "SQL را بخوانید و کپی یا دانلود کنید.",
                en: "Read the SQL, and copy or download it.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا نوع پایگاه داده مهم است؟",
                    en: "Why does the database matter?",
                },
                answer: {
                    fa: 'هر پایگاه داده نام‌ها را به شیوه خود در نقل‌قول می‌گذارد ("name"، `name` یا [name]) و بولی و متن یونیکد را جدا می‌نویسد.',
                    en: 'Each database quotes names in its own way ("name", `name`, or [name]), and writes booleans and Unicode text differently.',
                },
            },
        ],
    },
    example: "id,name,score\n1,Sara,12.5\n2,Ali,9",
};

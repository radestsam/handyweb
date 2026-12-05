import type { ToolDefinition } from "@handyweb/core";

export const sqliteViewerMeta: ToolDefinition = {
    id: "sqlite-viewer",
    slug: "sqlite-viewer",
    aliases: ["sqlite-browser", "db-viewer", "open-sqlite-file", "sqlite-database-viewer"],
    category: "developer",
    alsoIn: [],
    related: ["sql-formatter", "csv-to-sql", "sql-to-csv"],
    tags: ["sqlite", "database", "sql", "viewer", "wasm"],
    title: { fa: "نمایشگر SQLite", en: "SQLite Viewer" },
    seoTitle: {
        fa: "نمایشگر SQLite: باز کردن فایل و اجرای SELECT",
        en: "SQLite Viewer: Open a File and Run SELECT",
    },
    description: {
        fa: "فایل SQLite (‎.db‎ یا ‎.sqlite‎) را باز کنید، جدول‌ها را ببینید، پرس‌وجوی SELECT اجرا کنید و نتیجه را CSV بگیرید. فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Open an SQLite file (.db, .sqlite), browse its tables and schema, page through rows, run SELECT queries, and export the result as CSV. The file never leaves your device.",
    },
    keywords: {
        fa: ["نمایشگر sqlite", "باز کردن فایل sqlite", "مشاهده فایل db", "مرورگر پایگاه داده"],
        en: [
            "sqlite viewer",
            "sqlite file viewer",
            "open sqlite file",
            "sqlite browser online",
            "open db file online",
        ],
    },
    presets: [],
    execution: "worker",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["file"],
    outputKinds: ["structured", "text"],
    limitations: {
        fa: "فایل کامل در حافظه صفحه بارگذاری می‌شود، پس فایل تا ۵۰ مگابایت پذیرفته می‌شود. ابزار فقط می‌خواند و تغییری در فایل شما ذخیره نمی‌کند. پایگاه‌داده رمزدار (SQLCipher) باز نمی‌شود. هر پرس‌وجو حداکثر ۱٬۰۰۰ سطر برمی‌گرداند و فقط دستور اول اجرا می‌شود. اعداد صحیح بزرگ‌تر از ۲^۵۳ ممکن است گرد شوند.",
        en: "The whole file is loaded into the memory of the page, so a file up to 50 MB is accepted. The tool only reads, and it saves no change to your file. An encrypted database (SQLCipher) does not open. A query returns at most 1,000 rows, and only the first statement runs. Integers above 2^53 may be rounded.",
    },
    guide: {
        steps: [
            {
                fa: "فایل SQLite را بیندازید.",
                en: "Drop the SQLite file.",
            },
            {
                fa: "یک جدول یا نما را انتخاب کنید و سطرها را ورق بزنید.",
                en: "Pick a table or a view, and page through the rows.",
            },
            {
                fa: "برای پرس‌وجوی دلخواه، دستور SELECT را بنویسید و اجرا کنید. نتیجه را می‌توانید CSV بگیرید.",
                en: "For your own query, write a SELECT statement and run it. You can download the result as CSV.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "آیا فایل من تغییر می‌کند؟",
                    en: "Does the tool change my file?",
                },
                answer: {
                    fa: "نه. فایل فقط در حافظه خوانده می‌شود، حالت فقط‌خواندنی SQLite روشن است و ابزار هیچ‌چیز را در فایل شما ذخیره نمی‌کند.",
                    en: "No. The file is read in memory, the read-only mode of SQLite is on, and the tool saves nothing to your file.",
                },
            },
            {
                question: {
                    fa: "اگر پرس‌وجو خیلی طول بکشد چه کنم؟",
                    en: "What if a query takes too long?",
                },
                answer: {
                    fa: "دکمه ایست را بزنید. موتور SQLite در یک worker جدا اجرا می‌شود و صفحه قفل نمی‌کند.",
                    en: "Press Stop. The SQLite engine runs in a separate worker, so the page does not freeze.",
                },
            },
        ],
    },
};

import type { ToolDefinition } from "@handyweb/core";

export const csvCleanerMeta: ToolDefinition = {
    id: "csv-cleaner",
    slug: "csv-cleaner",
    aliases: ["clean-csv", "csv-cleanup", "remove-duplicate-rows-csv", "trim-csv"],
    category: "developer",
    alsoIn: ["text"],
    related: ["json-csv", "remove-duplicate-lines", "text-cleaner"],
    tags: ["csv", "clean", "duplicates", "trim"],
    title: { fa: "پاک‌سازی CSV", en: "CSV Cleaner" },
    seoTitle: {
        fa: "پاک‌سازی CSV و حذف سطرهای تکراری و خالی",
        en: "CSV Cleaner: Remove Duplicates and Empty Rows",
    },
    description: {
        fa: "فاصله‌های اضافه، سطرها و ستون‌های خالی، سطرهای تکراری و نویسه‌های نامرئی را از CSV پاک کنید و رقم‌های فارسی را لاتین کنید.",
        en: "Remove extra spaces, empty rows and columns, duplicate rows, and invisible characters from CSV, and change Persian digits to Latin digits.",
    },
    keywords: {
        fa: ["پاک‌سازی csv", "حذف سطر تکراری csv", "حذف سطر خالی csv", "اصلاح فایل csv"],
        en: [
            "csv cleaner",
            "clean csv",
            "remove duplicate rows csv",
            "trim csv",
            "remove empty rows csv",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text", "file"],
    outputKinds: ["text", "file"],
    limits: { maxInputBytes: 20_000_000, maxFileBytes: 20_000_000 },
    limitations: {
        fa: "ستون‌ها با جداکننده خودکار (ویرگول، نقطه‌ویرگول یا تب) شناخته می‌شوند. سطر تکراری باید در همه خانه‌ها یکسان باشد. «یکسان کردن شمار ستون‌ها» خانه پردار را هرگز نمی‌بُرد.",
        en: "The tool finds the delimiter (comma, semicolon, or tab) by itself. A duplicate row must be the same in every cell. “Make every row the same width” never cuts a cell that has data.",
    },
    guide: {
        steps: [
            { fa: "CSV را بچسبانید یا یک فایل برگزینید.", en: "Paste CSV, or choose a file." },
            { fa: "کارهای پاک‌سازی را برگزینید.", en: "Choose the cleaning steps." },
            {
                fa: "دگرگونی‌ها را بخوانید و CSV پاک‌شده را کپی یا دانلود کنید.",
                en: "Read the changes, and copy or download the cleaned CSV.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا نیم‌فاصله حذف نمی‌شود؟",
                    en: "Why does the ZWNJ stay?",
                },
                answer: {
                    fa: "نیم‌فاصله بخشی از نوشتار درست فارسی است، مانند «می‌خواهم». ابزار تنها نویسه‌های نامرئی بی‌کاربرد مانند فاصله صفر و نشانه‌های جهت را حذف می‌کند.",
                    en: "The ZWNJ is part of correct Persian spelling, as in «می‌خواهم». The tool removes only invisible characters that do nothing useful, such as zero-width spaces and direction marks.",
                },
            },
            {
                question: { fa: "فایل من بارگذاری می‌شود؟", en: "Is my file uploaded?" },
                answer: {
                    fa: "نه. فایل در مرورگر شما خوانده و پاک‌سازی می‌شود.",
                    en: "No. The file is read and cleaned in your browser.",
                },
            },
        ],
    },
    example: "name,city\n  Sara ,Tehran\n\nAli,Shiraz\n  Sara ,Tehran",
};

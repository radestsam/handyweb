import type { ToolDefinition } from "@handyweb/core";

export const csvXlsxMeta: ToolDefinition = {
    id: "csv-xlsx",
    slug: "csv-xlsx",
    aliases: ["csv-to-excel", "excel-to-csv", "csv-to-xlsx", "xlsx-to-csv", "convert-csv-to-excel"],
    category: "developer",
    alsoIn: [],
    related: ["csv-tsv", "csv-editor", "json-csv"],
    tags: ["csv", "excel", "xlsx", "spreadsheet", "convert"],
    title: { fa: "تبدیل CSV به اکسل و اکسل به CSV", en: "CSV to Excel and Excel to CSV" },
    seoTitle: {
        fa: "تبدیل CSV به اکسل و اکسل به CSV آنلاین",
        en: "CSV to Excel and Excel to CSV Converter",
    },
    description: {
        fa: "فایل CSV را به XLSX و فایل XLSX را به CSV تبدیل کنید. متن فارسی، تاریخ‌ها و صفرهای ابتدایی درست می‌مانند و فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Convert a CSV file to XLSX and an XLSX file to CSV. Persian text, dates, and leading zeros stay right, and the file never leaves your device.",
    },
    keywords: {
        fa: ["تبدیل csv به اکسل", "تبدیل اکسل به csv", "csv به xlsx", "xlsx به csv"],
        en: ["csv to excel", "excel to csv", "csv to xlsx converter", "xlsx to csv converter"],
    },
    presets: [],
    execution: "worker",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text", "file"],
    outputKinds: ["text", "file"],
    limitations: {
        fa: "فایل XLSX فقط مقدارها را می‌دهد: فرمول‌ها محاسبه نمی‌شوند (نتیجه ذخیره‌شده خوانده می‌شود) و استایل، نمودار، تصویر و سلول‌های ادغام‌شده نادیده گرفته می‌شوند. فایل قدیمی .xls پشتیبانی نمی‌شود. فایل CSV باید UTF-8 باشد. تا ۲ میلیون سلول.",
        en: "An XLSX file gives values only: formulas are not calculated (the saved result is read), and styles, charts, pictures, and merged cells are ignored. The old .xls format is not supported. A CSV file must be UTF-8. Up to 2 million cells.",
    },
    guide: {
        steps: [
            {
                fa: "حالت را انتخاب کنید و فایل را بیندازید یا متن CSV را بچسبانید.",
                en: "Pick the direction, and drop the file or paste the CSV text.",
            },
            {
                fa: "گزینه‌ها را تنظیم کنید: جداکننده، عدد یا متن، سرستون پررنگ و جهت برگه.",
                en: "Set the options: delimiter, number or text, bold header, and sheet direction.",
            },
            { fa: "نتیجه را دانلود کنید.", en: "Download the result." },
        ],
        faq: [
            {
                question: {
                    fa: "چرا فایل CSV فارسی در اکسل خراب نشان داده می‌شود؟",
                    en: "Why does a Persian CSV look broken in Excel?",
                },
                answer: {
                    fa: "اکسل CSV را بدون علامت BOM به‌صورت UTF-8 نمی‌خواند. هنگام تبدیل اکسل به CSV گزینه BOM را روشن بگذارید، یا CSV را به XLSX تبدیل کنید.",
                    en: "Excel does not read a CSV as UTF-8 without a byte order mark (BOM). Keep the BOM option on when you convert Excel to CSV, or convert the CSV to XLSX.",
                },
            },
            {
                question: {
                    fa: "چرا 007 صفر ابتدایی خود را از دست نمی‌دهد؟",
                    en: "Why does 007 keep its leading zeros?",
                },
                answer: {
                    fa: "مقدارهایی که صفر ابتدایی دارند یا بیش از ۱۵ رقم‌اند به‌صورت متن ذخیره می‌شوند تا شماره تلفن و شناسه خراب نشود.",
                    en: "A value with leading zeros, or with more than 15 digits, is stored as text, so phone numbers and IDs stay safe.",
                },
            },
        ],
    },
    example: "name,age\nSara,30\nAli,007",
};

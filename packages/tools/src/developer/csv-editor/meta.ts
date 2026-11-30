import type { ToolDefinition } from "@handyweb/core";

export const csvEditorMeta: ToolDefinition = {
    id: "csv-editor",
    slug: "csv-editor",
    aliases: ["csv-viewer", "edit-csv", "csv-table-editor", "tsv-editor"],
    category: "developer",
    alsoIn: [],
    related: ["json-csv"],
    tags: ["csv", "tsv", "table", "edit"],
    title: { fa: "ویرایشگر CSV", en: "CSV Editor" },
    seoTitle: {
        fa: "ویرایشگر CSV آنلاین به شکل جدول",
        en: "CSV Editor: Edit CSV Files as a Table Online",
    },
    description: {
        fa: "فایل CSV یا TSV را به شکل جدول باز کنید، خانه‌ها را ویرایش کنید، سطر و ستون بیفزایید یا حذف کنید، مرتب کنید و دوباره دانلود کنید.",
        en: "Open a CSV or TSV file as a table, edit cells, add or delete rows and columns, sort, and download it again.",
    },
    keywords: {
        fa: ["ویرایشگر csv", "ویرایش فایل csv", "نمایش csv", "باز کردن csv"],
        en: ["csv editor", "csv viewer", "edit csv online", "tsv editor", "csv table"],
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
    limits: { maxInputBytes: 50_000_000, maxFileBytes: 50_000_000 },
    limitations: {
        fa: "تا ۲ میلیون خانه. جدول ۱۰۰ سطر را در هر صفحه نشان می‌دهد. فرمول، رنگ و چند برگه (مانند Excel) در CSV نیست. فایل خروجی UTF-8 با BOM است تا Excel فارسی را درست نشان دهد.",
        en: "Up to 2 million cells. The table shows 100 rows on each page. CSV has no formulas, colors, or sheets (as in Excel). The download is UTF-8 with a BOM, so Excel shows Persian text correctly.",
    },
    guide: {
        steps: [
            { fa: "CSV را بچسبانید یا یک فایل برگزینید.", en: "Paste CSV, or choose a file." },
            {
                fa: "خانه‌ها را ویرایش کنید، یا سطر و ستون بیفزایید، حذف یا مرتب کنید.",
                en: "Edit cells, or add, delete, or sort rows and columns.",
            },
            { fa: "CSV تازه را کپی یا دانلود کنید.", en: "Copy or download the new CSV." },
        ],
        faq: [
            {
                question: {
                    fa: "فایل من بارگذاری می‌شود؟",
                    en: "Is my file uploaded?",
                },
                answer: {
                    fa: "نه. فایل در مرورگر شما خوانده و ویرایش می‌شود. فایل‌های بزرگ در یک Web Worker خوانده می‌شوند تا صفحه کند نشود.",
                    en: "No. The file is read and edited in your browser. Large files are read in a Web Worker, so the page does not slow down.",
                },
            },
            {
                question: {
                    fa: "چرا فارسی در Excel به هم ریخته است؟",
                    en: "Why is Persian text broken in Excel?",
                },
                answer: {
                    fa: "Excel بدون BOM فایل را UTF-8 نمی‌خواند. فایل دانلودشده از این ابزار BOM دارد.",
                    en: "Excel does not read a file as UTF-8 without a BOM. The file that this tool downloads has a BOM.",
                },
            },
        ],
    },
    example: "name,city,age\nSara,Tehran,31\nAli,Shiraz,27",
};

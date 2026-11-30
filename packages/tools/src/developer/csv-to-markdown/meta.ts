import type { ToolDefinition } from "@handyweb/core";

export const csvToMarkdownMeta: ToolDefinition = {
    id: "csv-to-markdown",
    slug: "csv-to-markdown",
    aliases: ["csv-to-markdown-table", "markdown-table-from-csv", "excel-to-markdown"],
    category: "developer",
    alsoIn: ["text"],
    related: ["json-csv", "markdown-editor"],
    tags: ["csv", "markdown", "table"],
    title: { fa: "تبدیل CSV به جدول Markdown", en: "CSV to Markdown Table" },
    seoTitle: {
        fa: "تبدیل CSV به جدول Markdown برای GitHub",
        en: "CSV to Markdown Table Converter for GitHub",
    },
    description: {
        fa: "یک جدول CSV یا خانه‌های کپی‌شده از Excel را به جدول Markdown (GFM) با چینش ستون‌ها و پیش‌نمایش تبدیل کنید.",
        en: "Convert a CSV table, or cells copied from Excel, into a Markdown (GFM) table with column alignment and a preview.",
    },
    keywords: {
        fa: ["تبدیل csv به markdown", "جدول markdown", "جدول گیت‌هاب"],
        en: [
            "csv to markdown",
            "csv to markdown table",
            "markdown table generator",
            "excel to markdown",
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
    outputKinds: ["text"],
    limits: { maxInputBytes: 5_000_000 },
    limitations: {
        fa: "جدول GFM خانه چندخطی ندارد، پس خط تازه به <br> تبدیل می‌شود. در «خودکار»، ستون‌های عددی راست‌چین و بقیه چپ‌چین می‌شوند.",
        en: "GFM tables have no multi-line cells, so line breaks become <br>. In “Auto”, number columns are right-aligned and the others left-aligned.",
    },
    guide: {
        steps: [
            {
                fa: "CSV را بچسبانید، یا خانه‌ها را از Excel کپی کنید (جداشده با تب).",
                en: "Paste CSV, or copy cells from Excel (tab-separated).",
            },
            { fa: "چینش ستون‌ها را برگزینید.", en: "Choose the column alignment." },
            { fa: "Markdown را کپی کنید.", en: "Copy the Markdown." },
        ],
        faq: [
            {
                question: { fa: "| درون خانه‌ها چه می‌شود؟", en: "What happens to | in cells?" },
                answer: {
                    fa: "به \\| تبدیل می‌شود تا جدول نشکند.",
                    en: "It becomes \\|, so the table does not break.",
                },
            },
        ],
    },
    example: "name,price\nPen,2\nBook,12",
};

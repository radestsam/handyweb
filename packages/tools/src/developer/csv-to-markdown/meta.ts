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
        fa: "تبدیل CSV به جدول Markdown، از اکسل هم",
        en: "CSV to Markdown Table Converter",
    },
    description: {
        fa: "جدول CSV یا خانه‌های کپی‌شده از اکسل را به جدول Markdown مرتب برای GitHub، README یا وبلاگ تبدیل کنید؛ با چینش ستون‌ها و پیش‌نمایش.",
        en: "Turn a CSV table, or cells copied from Excel, into a tidy Markdown table for GitHub, a README, or a blog, with column alignment and a preview.",
    },
    keywords: {
        fa: ["تبدیل csv به markdown", "ساخت جدول markdown", "تبدیل اکسل به markdown"],
        en: [
            "csv to markdown",
            "csv to markdown table",
            "excel to markdown table",
            "markdown table generator",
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

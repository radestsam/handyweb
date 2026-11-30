import type { ToolDefinition } from "@handyweb/core";

export const markdownTableEditorMeta: ToolDefinition = {
    id: "markdown-table-editor",
    slug: "markdown-table-editor",
    aliases: ["markdown-table-generator", "markdown-table-formatter", "md-table-editor"],
    category: "developer",
    alsoIn: ["text"],
    related: ["markdown-editor"],
    tags: ["markdown", "table", "editor", "format"],
    title: { fa: "ویرایشگر جدول Markdown", en: "Markdown Table Editor" },
    seoTitle: {
        fa: "ویرایشگر جدول Markdown آنلاین",
        en: "Markdown Table Editor and Formatter Online",
    },
    description: {
        fa: "جدول Markdown را بچسبانید یا از صفر بسازید، خانه‌ها و ستون‌ها را مثل یک جدول ویرایش کنید و نسخه مرتب و هم‌تراز آن را کپی کنید.",
        en: "Paste a Markdown table or start from scratch, edit cells and columns like a spreadsheet, and copy a neatly aligned version.",
    },
    keywords: {
        fa: ["جدول markdown", "ویرایش جدول markdown", "ساخت جدول مارک‌داون"],
        en: [
            "markdown table editor",
            "markdown table generator",
            "format markdown table",
            "markdown table formatter",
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
    limits: { maxInputBytes: 1_000_000 },
    limitations: {
        fa: "جدول GFM خانه چندخطی و ادغام‌شده ندارد. خط تازه درون خانه به <br> تبدیل می‌شود و | به \\|.",
        en: "GFM tables have no multi-line or merged cells. A line break in a cell becomes <br>, and | becomes \\|.",
    },
    guide: {
        steps: [
            {
                fa: "یک جدول Markdown را بچسبانید، یا جدول خالی را پر کنید.",
                en: "Paste a Markdown table, or fill in the empty one.",
            },
            {
                fa: "خانه‌ها، سطرها، ستون‌ها و چینش را ویرایش کنید.",
                en: "Edit the cells, rows, columns, and alignment.",
            },
            { fa: "Markdown را کپی کنید.", en: "Copy the Markdown." },
        ],
        faq: [
            {
                question: { fa: "چرا ستون‌ها هم‌عرض می‌شوند؟", en: "Why are the columns padded?" },
                answer: {
                    fa: "تا متن Markdown خودش هم مانند جدول خوانا باشد. نتیجه نمایش‌داده‌شده یکسان است.",
                    en: "So the Markdown source reads like a table too. The rendered result is the same.",
                },
            },
        ],
    },
    example: "| Name | City |\n| --- | --- |\n| Sara | Tehran |",
};

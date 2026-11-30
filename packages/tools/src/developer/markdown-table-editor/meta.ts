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
        fa: "ویرایشگر جدول Markdown و مرتب کردن آن",
        en: "Markdown Table Editor and Formatter",
    },
    description: {
        fa: "یک جدول Markdown را بچسبانید یا از نو بسازید، خانه‌ها، سطرها، ستون‌ها و چینش را ویرایش کنید و جدول مرتب‌شده را کپی کنید.",
        en: "Paste a Markdown table or start a new one, edit the cells, rows, columns, and alignment, and copy the tidy table.",
    },
    keywords: {
        fa: ["جدول markdown", "ویرایش جدول markdown", "ساخت جدول مارک‌داون"],
        en: [
            "markdown table editor",
            "markdown table generator",
            "format markdown table",
            "md table",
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

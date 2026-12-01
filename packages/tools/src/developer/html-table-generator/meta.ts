import type { ToolDefinition } from "@handyweb/core";

export const htmlTableGeneratorMeta: ToolDefinition = {
    id: "html-table-generator",
    slug: "html-table-generator",
    aliases: ["html-table-maker", "table-generator", "excel-to-html-table"],
    category: "developer",
    alsoIn: [],
    related: ["html-formatter", "html-preview"],
    tags: ["html", "table", "accessibility"],
    title: { fa: "ساخت جدول HTML", en: "HTML Table Generator" },
    seoTitle: {
        fa: "ساخت جدول HTML آنلاین از اکسل",
        en: "HTML Table Generator: Create Tables Online",
    },
    description: {
        fa: "خانه‌ها را بنویسید یا از اکسل بچسبانید و کد جدول HTML تمیز و دسترس‌پذیر با caption و سرستون بگیرید.",
        en: "Type your cells or paste them from Excel, and get clean, accessible HTML table code with a caption and headers.",
    },
    keywords: {
        fa: ["ساخت جدول html", "کد جدول html", "تبدیل اکسل به html"],
        en: ["html table generator", "create html table", "excel to html table", "html table code"],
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
    limitations: {
        fa: "تا ۱۰۰ سطر و ۲۰ ستون. خانه‌های ادغام‌شده (colspan و rowspan) ساخته نمی‌شوند.",
        en: "Up to 100 rows and 20 columns. Merged cells (colspan and rowspan) are not made.",
    },
    guide: {
        steps: [
            {
                fa: "خانه‌ها را از صفحه‌گسترده بچسبانید یا در جدول بنویسید.",
                en: "Paste the cells from a spreadsheet, or type them in the grid.",
            },
            {
                fa: "سرستون، سرسطر و عنوان را برگزینید.",
                en: "Choose the header row, the header column, and the caption.",
            },
            { fa: "کد HTML را کپی کنید.", en: "Copy the HTML code." },
        ],
        faq: [
            {
                question: { fa: "چرا th scope؟", en: "Why th scope?" },
                answer: {
                    fa: "scope به صفحه‌خوان‌ها می‌گوید هر سرستون یا سرسطر به کدام خانه‌ها تعلق دارد، پس جدول برای همه خواناست.",
                    en: "scope tells screen readers which cells each header belongs to, so the table is readable for everyone.",
                },
            },
        ],
    },
    example: "Name\tCity\nSara\tTehran",
};

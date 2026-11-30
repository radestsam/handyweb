import type { ToolDefinition } from "@handyweb/core";

export const csvColumnManagerMeta: ToolDefinition = {
    id: "csv-column-manager",
    slug: "csv-column-manager",
    aliases: ["csv-columns", "remove-csv-columns", "reorder-csv-columns", "rename-csv-columns"],
    category: "developer",
    alsoIn: [],
    related: ["json-csv"],
    tags: ["csv", "columns", "remove", "reorder", "rename"],
    title: { fa: "مدیریت ستون‌های CSV", en: "CSV Column Manager" },
    seoTitle: {
        fa: "مدیریت ستون‌های CSV: حذف، جابه‌جایی و تغییر نام",
        en: "CSV Column Manager: Remove, Reorder, Rename",
    },
    description: {
        fa: "ستون‌های یک فایل CSV را برگزینید، حذف کنید، جابه‌جا کنید یا نام تازه بدهید و CSV تازه را کپی کنید.",
        en: "Choose, remove, reorder, or rename the columns of a CSV file, and copy the new CSV.",
    },
    keywords: {
        fa: ["حذف ستون csv", "جابه‌جایی ستون csv", "تغییر نام ستون csv"],
        en: [
            "remove csv columns",
            "reorder csv columns",
            "rename csv columns",
            "select csv columns",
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
    limits: { maxInputBytes: 10_000_000 },
    limitations: {
        fa: "جداکننده خودکار شناخته می‌شود و در خروجی می‌ماند. اگر ورودی ستون‌های دیگری بگیرد، گزینش‌ها بازنشانی می‌شوند.",
        en: "The tool finds the delimiter by itself and keeps it in the output. If the input gets other columns, the choices are reset.",
    },
    guide: {
        steps: [
            { fa: "CSV را بچسبانید.", en: "Paste the CSV." },
            {
                fa: "ستون‌هایی را که می‌خواهید نگه دارید، نام تازه بدهید و جابه‌جا کنید.",
                en: "Keep, rename, and move the columns that you want.",
            },
            { fa: "CSV تازه را کپی کنید.", en: "Copy the new CSV." },
        ],
        faq: [
            {
                question: {
                    fa: "داده‌ها هم جابه‌جا می‌شوند؟",
                    en: "Does the data move with the column?",
                },
                answer: {
                    fa: "بله. هر ستون با همه خانه‌هایش جابه‌جا یا حذف می‌شود.",
                    en: "Yes. Each column moves or goes away with all of its cells.",
                },
            },
            {
                question: {
                    fa: "داده من به جایی فرستاده می‌شود؟",
                    en: "Is my data sent anywhere?",
                },
                answer: {
                    fa: "نه. همه کار در مرورگر شما انجام می‌شود.",
                    en: "No. All the work happens in your browser.",
                },
            },
        ],
    },
    example: "id,name,email,city\n1,Sara,sara@example.com,Tehran\n2,Ali,ali@example.com,Shiraz",
};

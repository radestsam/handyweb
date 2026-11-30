import type { ToolDefinition } from "@handyweb/core";

export const jsonToHtmlTableMeta: ToolDefinition = {
    id: "json-to-html-table",
    slug: "json-to-html-table",
    aliases: ["json-to-table", "json-to-html", "json-table-generator"],
    category: "developer",
    alsoIn: [],
    related: ["json-csv", "json-formatter", "html-formatter"],
    tags: ["json", "html", "table"],
    title: { fa: "تبدیل JSON به جدول HTML", en: "JSON to HTML Table" },
    seoTitle: {
        fa: "تبدیل JSON به جدول HTML با پیش‌نمایش",
        en: "JSON to HTML Table Converter with Preview",
    },
    description: {
        fa: "آرایه یا شیء JSON را به کد جدول HTML آماده تبدیل کنید؛ با سرستون، جدول‌های تو در تو و CSS ساده، و پیش از کپی نتیجه را ببینید.",
        en: "Convert a JSON array or object into ready HTML table code, with headers, nested tables, and basic CSS, and preview it before you copy.",
    },
    keywords: {
        fa: ["تبدیل json به html", "تبدیل json به جدول", "نمایش json در جدول"],
        en: ["json to html table", "json to table", "convert json to html", "json table viewer"],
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
        fa: "همه متن‌ها escape می‌شوند، پس HTML درون داده به شکل متن می‌آید. پیش‌نمایش تا ۲۰۰ سطر را نشان می‌دهد؛ کد خروجی همه سطرها را دارد.",
        en: "All text is escaped, so HTML inside the data shows as text. The preview shows up to 200 rows; the output code has all of them.",
    },
    guide: {
        steps: [
            { fa: "JSON را بچسبانید.", en: "Paste the JSON." },
            {
                fa: "گزینه‌ها را برگزینید و پیش‌نمایش را ببینید.",
                en: "Choose the options, and look at the preview.",
            },
            { fa: "کد HTML را کپی کنید.", en: "Copy the HTML code." },
        ],
        faq: [
            {
                question: { fa: "کدام JSON جدول می‌شود؟", en: "Which JSON makes which table?" },
                answer: {
                    fa: "آرایه‌ای از شیءها هر شیء را یک سطر و هر کلید را یک ستون می‌کند. یک شیء تنها جدول دوستونی کلید و مقدار می‌شود.",
                    en: "An array of objects gives one row per object and one column per key. One object gives a two-column table of keys and values.",
                },
            },
        ],
    },
    example: '[{"name":"Sara","city":"Tehran"},{"name":"Ali","city":"Shiraz"}]',
};

import type { ToolDefinition } from "@handyweb/core";

export const jsonTomlMeta: ToolDefinition = {
    id: "json-toml",
    slug: "json-toml",
    aliases: ["toml-to-json", "json-to-toml", "toml-json-converter", "toml-validator"],
    category: "developer",
    alsoIn: [],
    related: ["json-yaml", "json-formatter", "yaml-formatter"],
    tags: ["toml", "json", "convert", "config"],
    title: { fa: "تبدیل TOML به JSON", en: "TOML to JSON Converter" },
    seoTitle: {
        fa: "تبدیل TOML به JSON و JSON به TOML آنلاین",
        en: "TOML to JSON Converter (and JSON to TOML)",
    },
    description: {
        fa: "فایل TOML مثل Cargo.toml یا pyproject.toml را به JSON تبدیل کنید یا برعکس. اگر TOML خطا داشته باشد، شماره خط آن نشان داده می‌شود.",
        en: "Convert a TOML file like Cargo.toml or pyproject.toml to JSON, or JSON to TOML. If the TOML has an error, you see its line number.",
    },
    keywords: {
        fa: ["تبدیل toml به json", "تبدیل json به toml", "بررسی فایل toml"],
        en: [
            "toml to json",
            "json to toml",
            "toml converter",
            "toml validator",
            "toml parser online",
        ],
    },
    presets: [
        {
            id: "json-to-toml",
            title: { fa: "تبدیل JSON به TOML", en: "JSON to TOML Converter" },
            keywords: { fa: ["json به toml"], en: ["json to toml"] },
            options: { direction: "json-to-toml" },
        },
    ],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["text"],
    limits: { maxInputBytes: 5_000_000 },
    limitations: {
        fa: "TOML 1.0. توضیح‌ها در JSON نمی‌مانند. تاریخ و زمان رشته می‌شوند، و inf و nan در JSON به null تبدیل می‌شوند. عددهای درست بزرگ‌تر از ۲ به توان ۵۳ گرد می‌شوند.",
        en: "TOML 1.0. Comments do not survive in JSON. Dates and times become strings, and inf and nan become null in JSON. Integers larger than 2 to the 53rd are rounded.",
    },
    guide: {
        steps: [
            { fa: "سو را برگزینید.", en: "Choose the direction." },
            { fa: "TOML یا JSON را بچسبانید.", en: "Paste the TOML or the JSON." },
            {
                fa: "خروجی را کپی کنید، یا خطا را با شماره خط بخوانید.",
                en: "Copy the output, or read the error with its line number.",
            },
        ],
        faq: [
            {
                question: { fa: "TOML چیست؟", en: "What is TOML?" },
                answer: {
                    fa: "قالبی ساده برای فایل‌های پیکربندی، که در Cargo (Rust)، pyproject.toml (Python) و Hugo به کار می‌رود.",
                    en: "A simple format for config files, used by Cargo (Rust), pyproject.toml (Python), and Hugo.",
                },
            },
        ],
    },
    example: 'title = "HandyWeb"\n\n[server]\nport = 8080\nhosts = ["a", "b"]',
};

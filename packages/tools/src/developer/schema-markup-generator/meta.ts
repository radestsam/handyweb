import type { ToolDefinition } from "@handyweb/core";

export const schemaMarkupGeneratorMeta: ToolDefinition = {
    id: "schema-markup-generator",
    slug: "schema-markup-generator",
    aliases: ["json-ld-generator", "schema-org-generator", "structured-data-generator"],
    category: "developer",
    alsoIn: [],
    related: ["json-formatter", "json-schema-validator"],
    tags: ["seo", "schema", "json-ld", "structured-data"],
    title: { fa: "ساخت Schema Markup", en: "Schema Markup Generator" },
    seoTitle: {
        fa: "ساخت Schema Markup و JSON-LD",
        en: "Schema Markup Generator for JSON-LD",
    },
    description: {
        fa: "برای سازمان، وب‌سایت، مقاله، محصول، پرسش‌های متداول و مسیر صفحه (breadcrumb) کد JSON-LD بسازید. فیلدهای لازم، نشانی‌ها و تاریخ‌ها بررسی می‌شوند.",
        en: "Create JSON-LD for an organization, website, article, product, FAQ, or breadcrumb trail. Required fields, URLs, and dates are checked.",
    },
    keywords: {
        fa: ["ساخت schema markup", "json-ld", "داده ساختاریافته", "schema.org"],
        en: [
            "schema markup generator",
            "json-ld generator",
            "structured data generator",
            "schema.org generator",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["structured"],
    outputKinds: ["text"],
    limitations: {
        fa: "ابزار JSON-LD معتبر می‌سازد ولی نمی‌تواند تضمین کند موتور جستجو برای صفحه نتیجه غنی نشان دهد. فقط شش نوع پرکاربرد پشتیبانی می‌شود.",
        en: "The tool writes valid JSON-LD. It cannot promise that a search engine will show a rich result. Only six common types are supported.",
    },
    guide: {
        steps: [
            { fa: "نوع داده را انتخاب کنید.", en: "Pick the type of data." },
            {
                fa: "فیلدها را پر کنید و هشدارها را بخوانید.",
                en: "Fill the fields, and read the warnings.",
            },
            {
                fa: "اسکریپت را کپی کنید و در <head> یا <body> صفحه بگذارید.",
                en: "Copy the script, and put it in the <head> or the <body> of the page.",
            },
        ],
        faq: [
            {
                question: { fa: "JSON-LD چیست؟", en: "What is JSON-LD?" },
                answer: {
                    fa: "قالبی برای نوشتن داده ساختاریافته در یک تگ script. موتورهای جستجو از آن برای فهم محتوای صفحه استفاده می‌کنند.",
                    en: "A format for structured data in a script tag. Search engines use it to understand the content of a page.",
                },
            },
            {
                question: {
                    fa: "داده باید با محتوای دیده‌شده یکی باشد؟",
                    en: "Must the data match the visible content?",
                },
                answer: {
                    fa: "بله. داده‌ای که در صفحه دیده نمی‌شود می‌تواند باعث نادیده‌گرفتن یا جریمه شود.",
                    en: "Yes. Data that users cannot see on the page can be ignored or can cause a penalty.",
                },
            },
        ],
    },
    example: "HandyWeb",
};

import type { ToolDefinition } from "@handyweb/core";

export const openApiViewerMeta: ToolDefinition = {
    id: "openapi-viewer",
    slug: "openapi-viewer",
    aliases: ["swagger-viewer", "openapi-explorer", "swagger-editor-viewer"],
    category: "developer",
    alsoIn: [],
    related: ["yaml-formatter", "json-formatter", "json-schema-validator"],
    tags: ["openapi", "swagger", "api", "viewer"],
    title: { fa: "نمایشگر OpenAPI", en: "OpenAPI Viewer" },
    seoTitle: {
        fa: "نمایشگر OpenAPI و Swagger بی‌بارگذاری",
        en: "OpenAPI Viewer for Swagger and OpenAPI 3 Files",
    },
    description: {
        fa: "یک سند OpenAPI 3 یا Swagger 2.0 را بچسبانید و مسیرها، پارامترها، بدنه درخواست و پاسخ‌ها را به شکل خوانا ببینید.",
        en: "Paste an OpenAPI 3 or Swagger 2.0 document, and read its operations, parameters, request bodies, and responses in a clear list.",
    },
    keywords: {
        fa: ["نمایش openapi", "نمایش swagger", "مستند api", "خواندن swagger"],
        en: ["openapi viewer", "swagger viewer", "view openapi spec", "openapi explorer"],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["structured"],
    limits: { maxInputBytes: 10_000_000 },
    limitations: {
        fa: "$refهای درون سند دنبال می‌شوند. $refهای بیرونی تنها با نام نشان داده می‌شوند، چون ابزار چیزی بارگیری نمی‌کند. ابزار درخواست نمی‌فرستد و سند را کامل اعتبارسنجی نمی‌کند.",
        en: "Local $refs are followed. External $refs are shown by name only, because the tool loads nothing. The tool sends no requests and does not fully validate the document.",
    },
    guide: {
        steps: [
            { fa: "سند OpenAPI را بچسبانید.", en: "Paste the OpenAPI document." },
            { fa: "مسیرها را پالایش کنید.", en: "Filter the operations." },
            {
                fa: "هر عملیات را باز کنید تا جزئیات آن را ببینید.",
                en: "Open each operation to see its details.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "سند من به جایی فرستاده می‌شود؟",
                    en: "Is my document sent anywhere?",
                },
                answer: {
                    fa: "نه. سند در مرورگر شما خوانده می‌شود. نشانی‌های سرور تنها نمایش داده می‌شوند.",
                    en: "No. The document is read in your browser. Server URLs are only shown.",
                },
            },
        ],
    },
    example:
        "openapi: 3.1.0\ninfo:\n  title: Shop API\n  version: '1.0'\npaths:\n  /users:\n    get:\n      summary: List users\n      responses:\n        '200':\n          description: OK",
};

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
        fa: "نمایشگر OpenAPI و Swagger به‌صورت خوانا",
        en: "OpenAPI Viewer: Read Swagger Files Online",
    },
    description: {
        fa: "فایل OpenAPI 3 یا Swagger 2.0 را بچسبانید و همه مسیرها، پارامترها، بدنه درخواست و پاسخ‌ها را در یک فهرست مرتب و قابل جستجو ببینید.",
        en: "Paste an OpenAPI 3 or Swagger 2.0 file and see every endpoint, parameter, request body, and response in a clean, searchable list.",
    },
    keywords: {
        fa: ["نمایش swagger", "مشاهده فایل openapi", "خواندن مستند api", "swagger viewer"],
        en: [
            "openapi viewer",
            "swagger viewer online",
            "view openapi yaml",
            "swagger ui alternative",
            "openapi explorer",
        ],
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

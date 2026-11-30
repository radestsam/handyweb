import type { ToolDefinition } from "@handyweb/core";

export const openApiGeneratorMeta: ToolDefinition = {
    id: "openapi-generator",
    slug: "openapi-generator",
    aliases: ["swagger-generator", "openapi-spec-generator", "openapi-builder"],
    category: "developer",
    alsoIn: [],
    related: ["json-formatter", "yaml-formatter", "json-yaml"],
    tags: ["openapi", "swagger", "api", "yaml"],
    title: { fa: "ساخت سند OpenAPI", en: "OpenAPI Generator" },
    seoTitle: {
        fa: "ساخت سند OpenAPI 3.1 از نمونه JSON",
        en: "OpenAPI Generator: OpenAPI 3.1 from JSON Samples",
    },
    description: {
        fa: "مسیرهای API را با نمونه JSON درخواست و پاسخ بنویسید و یک سند OpenAPI 3.1 (Swagger) در YAML یا JSON بگیرید.",
        en: "Describe API endpoints with JSON samples of the request and the response, and get an OpenAPI 3.1 (Swagger) document in YAML or JSON.",
    },
    keywords: {
        fa: ["ساخت openapi", "ساخت swagger", "مستند api", "openapi yaml"],
        en: ["openapi generator", "swagger generator", "openapi from json", "create openapi spec"],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["structured"],
    outputKinds: ["text", "file"],
    limitations: {
        fa: "تنها بدنه JSON، پاسخ موفق، و پارامترهای مسیر از نوع رشته. پارامترهای query، سرآیندها، امنیت و خطاها را خودتان بیفزایید.",
        en: "JSON bodies, the success response, and string path parameters only. Add query parameters, headers, security, and errors yourself.",
    },
    guide: {
        steps: [
            {
                fa: "نام، نسخه و نشانی API را بنویسید.",
                en: "Type the title, the version, and the server of the API.",
            },
            {
                fa: "برای هر مسیر روش، مسیر و نمونه JSON را بنویسید.",
                en: "For each endpoint, type the method, the path, and the JSON samples.",
            },
            { fa: "سند را کپی یا دانلود کنید.", en: "Copy or download the document." },
        ],
        faq: [
            {
                question: {
                    fa: "OpenAPI با Swagger چه فرقی دارد؟",
                    en: "How is OpenAPI different from Swagger?",
                },
                answer: {
                    fa: "OpenAPI نام تازه Swagger Specification است. سند ساخته‌شده در Swagger UI و ابزارهای OpenAPI 3.1 باز می‌شود.",
                    en: "OpenAPI is the new name of the Swagger Specification. The document opens in Swagger UI and other OpenAPI 3.1 tools.",
                },
            },
        ],
    },
    example: "Shop API",
};

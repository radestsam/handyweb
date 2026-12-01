import type { ToolDefinition } from "@handyweb/core";

export const mockApiGeneratorMeta: ToolDefinition = {
    id: "mock-api-generator",
    slug: "mock-api-generator",
    aliases: ["msw-handler-generator", "json-server-generator", "fake-api-generator"],
    category: "developer",
    alsoIn: [],
    related: ["json-formatter", "http-status"],
    tags: ["mock", "api", "msw", "json-server", "test"],
    title: { fa: "ساخت API آزمایشی", en: "Mock API Generator" },
    seoTitle: {
        fa: "ساخت API آزمایشی برای MSW و json-server",
        en: "Mock API Generator for MSW and json-server",
    },
    description: {
        fa: "مسیرهای API را با کد وضعیت، تأخیر و پاسخ JSON تعریف کنید و فایل handlers.js برای MSW یا db.json برای json-server بگیرید؛ بی‌نیاز به بک‌اند واقعی.",
        en: "Define API routes with a status code, a delay, and a JSON response, and get handlers.js for MSW or db.json for json-server. No real backend needed.",
    },
    keywords: {
        fa: ["api آزمایشی", "mock api", "ساخت api فیک", "msw", "json-server"],
        en: [
            "mock api generator",
            "fake rest api",
            "msw handlers generator",
            "json-server db.json",
            "mock api for frontend",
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
    outputKinds: ["text", "file"],
    limitations: {
        fa: "ابزار هیچ سروری اجرا نمی‌کند و تنها فایل پیکربندی می‌نویسد. json-server تنها مسیرهای GET بی‌پارامتر را می‌گیرد.",
        en: "The tool runs no server; it only writes a config file. json-server uses GET routes without parameters only.",
    },
    guide: {
        steps: [
            { fa: "مسیرها و پاسخ‌ها را بنویسید.", en: "Describe the routes and the answers." },
            {
                fa: "خروجی MSW یا json-server را برگزینید.",
                en: "Choose MSW or json-server as the output.",
            },
            { fa: "فایل را کپی یا دانلود کنید.", en: "Copy or download the file." },
        ],
        faq: [
            {
                question: { fa: "MSW چیست؟", en: "What is MSW?" },
                answer: {
                    fa: "Mock Service Worker درخواست‌ها را در مرورگر یا Node می‌گیرد و پاسخ آزمایشی می‌دهد، پس فرانت‌اند بی‌سرور واقعی کار می‌کند.",
                    en: "Mock Service Worker catches requests in the browser or in Node and gives test answers, so a front end works without the real server.",
                },
            },
        ],
    },
    example: '[{"id": 1, "name": "Sara"}]',
};

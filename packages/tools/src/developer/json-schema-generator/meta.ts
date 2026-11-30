import type { ToolDefinition } from "@handyweb/core";

export const jsonSchemaGeneratorMeta: ToolDefinition = {
    id: "json-schema-generator",
    slug: "json-schema-generator",
    aliases: ["json-to-json-schema", "generate-json-schema", "json-schema-inference"],
    category: "developer",
    alsoIn: [],
    related: ["json-schema-validator", "json-formatter"],
    tags: ["json", "schema", "generate"],
    title: { fa: "ساخت JSON Schema", en: "JSON Schema Generator" },
    seoTitle: {
        fa: "ساخت JSON Schema از نمونه JSON",
        en: "JSON Schema Generator from a JSON Sample",
    },
    description: {
        fa: "از یک نمونه JSON یک JSON Schema (نسخه 2020-12 یا 7) بسازید، با فیلدهای الزامی و فرمت رشته‌ها.",
        en: "Make a JSON Schema (draft 2020-12 or 7) from a JSON sample, with required fields and string formats.",
    },
    keywords: {
        fa: ["ساخت json schema", "تبدیل json به schema", "json schema"],
        en: [
            "json schema generator",
            "json to json schema",
            "generate json schema",
            "infer schema",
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
    limits: { maxInputBytes: 2_000_000 },
    limitations: {
        fa: "یک نمونه همه حالت‌های داده را نشان نمی‌دهد. ابزار بازه عددها، طول رشته‌ها، enum و الگو نمی‌سازد. فیلدی که در نمونه null است، تنها نوع null می‌گیرد.",
        en: "One sample does not show every case of the data. The tool does not add number ranges, string lengths, enums, or patterns. A field that is null in the sample gets only the null type.",
    },
    guide: {
        steps: [
            { fa: "یک نمونه JSON را بچسبانید.", en: "Paste a JSON sample." },
            { fa: "نسخه و گزینه‌ها را برگزینید.", en: "Choose the draft and the options." },
            {
                fa: "Schema را کپی کنید و با «بررسی JSON با JSON Schema» بیازمایید.",
                en: "Copy the schema, and test it with the JSON Schema Validator.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "کدام فیلدها الزامی می‌شوند؟",
                    en: "Which fields are required?",
                },
                answer: {
                    fa: "فیلدی که در همه شیءهای یک جا هست. اگر در یک آرایه از شیءها، فیلدی در برخی شیءها نباشد، الزامی نیست.",
                    en: "A field that every object at its place has. In an array of objects, a field that some objects do not have is not required.",
                },
            },
            {
                question: {
                    fa: "JSON من به جایی فرستاده می‌شود؟",
                    en: "Is my JSON sent anywhere?",
                },
                answer: {
                    fa: "نه. Schema در مرورگر شما ساخته می‌شود.",
                    en: "No. The schema is made in your browser.",
                },
            },
        ],
    },
    example: '{"id":1,"email":"sara@example.com","tags":["admin"],"created":"2026-11-30"}',
};

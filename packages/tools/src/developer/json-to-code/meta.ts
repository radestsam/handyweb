import type { ToolDefinition } from "@handyweb/core";

export const jsonToCodeMeta: ToolDefinition = {
    id: "json-to-code",
    slug: "json-to-code",
    aliases: ["json-to-typescript", "json-to-go", "json-to-python", "json-to-types"],
    category: "developer",
    alsoIn: [],
    related: ["json-formatter", "json-schema-validator", "json-yaml"],
    tags: ["json", "typescript", "go", "python", "types", "code"],
    title: { fa: "تبدیل JSON به کد", en: "JSON to Code" },
    seoTitle: {
        fa: "تبدیل JSON به کد TypeScript، Go و پایتون",
        en: "JSON to Code: TypeScript, Go, and Python Types",
    },
    description: {
        fa: "JSON خود را بچسبانید و همان لحظه interface تایپ‌اسکریپت، struct گو با تگ json یا کلاس TypedDict پایتون بگیرید. رایگان و بی‌بارگذاری.",
        en: "Paste JSON and get TypeScript interfaces, Go structs with json tags, or Python TypedDict classes right away. Free, and your data never leaves the browser.",
    },
    keywords: {
        fa: [
            "تبدیل json به typescript",
            "تبدیل json به interface",
            "تبدیل json به struct گو",
            "تبدیل json به کلاس پایتون",
            "ساخت تایپ از json",
        ],
        en: [
            "json to typescript",
            "json to typescript interface",
            "json to go struct",
            "json to python class",
            "json to types online",
        ],
    },
    presets: [
        {
            id: "go",
            title: { fa: "تبدیل JSON به Go Struct", en: "JSON to Go Struct" },
            keywords: { fa: ["json به go"], en: ["json to go struct"] },
            options: { language: "go" },
        },
        {
            id: "python",
            title: { fa: "تبدیل JSON به کلاس پایتون", en: "JSON to Python TypedDict" },
            keywords: { fa: ["json به پایتون"], en: ["json to python"] },
            options: { language: "python" },
        },
    ],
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
        fa: "ابزار تنها همین نمونه را می‌بیند. فیلدی که در نمونه null است، نوع null می‌گیرد، و آرایه خالی نوع ناشناخته. کد پایتون به پایتون ۳.۱۱ یا تازه‌تر نیاز دارد.",
        en: "The tool sees this sample only. A field that is null in the sample gets the null type, and an empty array gets an unknown item type. The Python code needs Python 3.11 or later.",
    },
    guide: {
        steps: [
            { fa: "یک نمونه JSON را بچسبانید.", en: "Paste a JSON sample." },
            {
                fa: "زبان و نام نوع اصلی را برگزینید.",
                en: "Choose the language and the root type name.",
            },
            {
                fa: "کد را کپی کنید و در صورت نیاز ویرایش کنید.",
                en: "Copy the code, and edit it if necessary.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "فیلد اختیاری چگونه شناخته می‌شود؟",
                    en: "How does the tool find optional fields?",
                },
                answer: {
                    fa: "در یک آرایه از شیءها، فیلدی که در برخی شیءها نیست اختیاری است: ? در TypeScript، omitempty در Go و NotRequired در پایتون.",
                    en: "In an array of objects, a field that some objects do not have is optional: ? in TypeScript, omitempty in Go, and NotRequired in Python.",
                },
            },
            {
                question: {
                    fa: "JSON من به جایی فرستاده می‌شود؟",
                    en: "Is my JSON sent anywhere?",
                },
                answer: {
                    fa: "نه. نوع‌ها در مرورگر شما ساخته می‌شوند.",
                    en: "No. The types are made in your browser.",
                },
            },
        ],
    },
    example: '{"id":1,"name":"Sara","tags":["admin"],"address":{"city":"Tehran"}}',
};

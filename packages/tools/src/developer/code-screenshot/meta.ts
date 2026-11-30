import type { ToolDefinition } from "@handyweb/core";

export const codeScreenshotMeta: ToolDefinition = {
    id: "code-screenshot",
    slug: "code-screenshot",
    aliases: ["code-to-image", "code-image-generator", "code-snippet-image"],
    category: "developer",
    alsoIn: ["image"],
    related: ["js-formatter", "json-formatter"],
    tags: ["code", "image", "screenshot", "png"],
    title: { fa: "تصویر از کد", en: "Code Screenshot Generator" },
    seoTitle: {
        fa: "تصویر از کد: ساخت عکس زیبا از کد برنامه",
        en: "Code Screenshot Generator: Code to PNG Image",
    },
    description: {
        fa: "کد را بچسبانید و تصویر PNG زیبا با رنگ‌آمیزی ساده، قاب پنجره، شماره خط و پس‌زمینه دلخواه بسازید.",
        en: "Paste code and make a clean PNG image with simple highlighting, a window frame, line numbers, and a background of your choice.",
    },
    keywords: {
        fa: ["تصویر از کد", "عکس کد", "اسکرین‌شات کد"],
        en: ["code screenshot", "code to image", "code snippet image", "carbon alternative"],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["image", "file"],
    limits: { maxInputBytes: 200_000 },
    limitations: {
        fa: "رنگ‌آمیزی ساده است: رشته، توضیح، عدد و واژه‌های کلیدی رایج. ابزار هیچ زبانی را کامل نمی‌شناسد. قلم، قلم monospace دستگاه شماست. تا ۳۰۰ خط.",
        en: "The highlighting is simple: strings, comments, numbers, and common keywords. The tool does not fully know any language. The font is the monospace font of your device. Up to 300 lines.",
    },
    guide: {
        steps: [
            { fa: "کد را بچسبانید.", en: "Paste the code." },
            {
                fa: "پوسته، رنگ و حاشیه را برگزینید.",
                en: "Choose the theme, the color, and the padding.",
            },
            { fa: "PNG را دانلود کنید.", en: "Download the PNG." },
        ],
        faq: [
            {
                question: { fa: "کد من بارگذاری می‌شود؟", en: "Is my code uploaded?" },
                answer: {
                    fa: "نه. تصویر با canvas در مرورگر شما کشیده می‌شود.",
                    en: "No. The image is drawn with a canvas in your browser.",
                },
            },
        ],
    },
    example: 'const greeting = "Hello"; // say hi\nconsole.log(greeting);',
};

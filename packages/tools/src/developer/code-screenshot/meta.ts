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
        fa: "تصویر از کد: عکس زیبا از کد برنامه",
        en: "Code Screenshot Generator: Code to Image",
    },
    description: {
        fa: "کد را بچسبانید و یک عکس PNG زیبا با قاب پنجره، شماره خط و پس‌زمینه دلخواه برای توییت، اسلاید یا پست بگیرید.",
        en: "Paste your code and get a clean PNG image with a window frame, line numbers, and your choice of background, ready for posts and slides.",
    },
    keywords: {
        fa: ["عکس از کد", "تصویر کد برنامه", "اسکرین‌شات کد"],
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

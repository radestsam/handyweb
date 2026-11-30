import type { ToolDefinition } from "@handyweb/core";

export const iframeGeneratorMeta: ToolDefinition = {
    id: "iframe-generator",
    slug: "iframe-generator",
    aliases: [
        "embed-code-generator",
        "youtube-embed-generator",
        "aparat-embed",
        "responsive-iframe",
    ],
    category: "developer",
    alsoIn: [],
    related: ["url-parser", "html-preview"],
    tags: ["iframe", "embed", "youtube", "aparat", "html"],
    title: { fa: "ساخت کد iframe", en: "iFrame Generator" },
    seoTitle: {
        fa: "ساخت کد iframe و جاسازی ویدیو یوتیوب و آپارات",
        en: "iFrame Generator: Responsive Embed Code",
    },
    description: {
        fa: "کد iframe واکنش‌گرا با عنوان، بارگذاری تنبل، sandbox و دسترسی‌ها بسازید. پیوندهای YouTube و آپارات خودکار به نشانی embed تبدیل می‌شوند.",
        en: "Make responsive iframe code with a title, lazy loading, sandbox, and permissions. YouTube and Aparat links become embed links automatically.",
    },
    keywords: {
        fa: ["کد iframe", "جاسازی ویدیو", "embed آپارات", "embed یوتیوب"],
        en: ["iframe generator", "embed code generator", "responsive iframe", "youtube embed code"],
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
    limitations: {
        fa: "ابزار نشانی را باز نمی‌کند، پس نمی‌داند آن سایت اجازه جاسازی می‌دهد یا نه (X-Frame-Options یا CSP frame-ancestors).",
        en: "The tool does not open the URL, so it does not know whether that site allows embedding (X-Frame-Options or CSP frame-ancestors).",
    },
    guide: {
        steps: [
            { fa: "نشانی صفحه یا ویدیو را بچسبانید.", en: "Paste the page or video URL." },
            {
                fa: "عنوان، اندازه و گزینه‌ها را برگزینید.",
                en: "Choose the title, the size, and the options.",
            },
            { fa: "کد HTML را کپی کنید.", en: "Copy the HTML code." },
        ],
        faq: [
            {
                question: { fa: "چرا youtube-nocookie؟", en: "Why youtube-nocookie?" },
                answer: {
                    fa: "نسخه حریم‌خصوصی YouTube پیش از پخش ویدیو کوکی ردیابی نمی‌گذارد.",
                    en: "The privacy-enhanced mode of YouTube does not set tracking cookies before the video plays.",
                },
            },
        ],
    },
    example: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
};

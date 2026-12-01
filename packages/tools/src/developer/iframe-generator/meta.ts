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
        fa: "ساخت کد iframe و امبد ویدیو یوتیوب و آپارات",
        en: "iFrame Generator: Responsive Embed Code",
    },
    description: {
        fa: "کد iframe واکنش‌گرا برای امبد ویدیو، نقشه یا صفحه بسازید. لینک یوتیوب و آپارات خودکار به لینک امبد تبدیل می‌شود.",
        en: "Create responsive iframe code to embed a video, map, or page. YouTube and Aparat links are turned into embed links for you.",
    },
    keywords: {
        fa: ["کد iframe", "امبد ویدیو آپارات", "امبد یوتیوب", "قرار دادن ویدیو در سایت"],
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

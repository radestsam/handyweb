import type { ToolDefinition } from "@handyweb/core";

export const readmeGeneratorMeta: ToolDefinition = {
    id: "readme-generator",
    slug: "readme-generator",
    aliases: ["github-readme-generator", "readme-maker", "readme-md-generator"],
    category: "developer",
    alsoIn: ["text"],
    related: ["markdown-editor"],
    tags: ["readme", "markdown", "github", "documentation"],
    title: { fa: "ساخت فایل README", en: "README Generator" },
    seoTitle: { fa: "ساخت فایل README برای گیت‌هاب", en: "README Generator for GitHub Projects" },
    description: {
        fa: "نام، توضیح، ویژگی‌ها، نصب و مجوز پروژه را وارد کنید و یک README.md مرتب برای گیت‌هاب با سرفصل‌های فارسی یا انگلیسی بگیرید.",
        en: "Fill in your project's name, description, features, install steps, and license, and get a tidy README.md for GitHub with English or Persian headings.",
    },
    keywords: {
        fa: ["ساخت readme", "فایل readme گیت‌هاب", "نمونه readme فارسی"],
        en: [
            "readme generator",
            "github readme generator",
            "readme.md template",
            "create readme file",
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
    outputKinds: ["text", "file"],
    limitations: {
        fa: "ابزار تنها آنچه را می‌نویسید قالب‌بندی می‌کند و مخزن شما را نمی‌خواند. متن مجوز را جدا در فایل LICENSE بگذارید.",
        en: "The tool only formats what you type; it does not read your repository. Put the license text in a separate LICENSE file.",
    },
    guide: {
        steps: [
            {
                fa: "نام و شرح پروژه را بنویسید.",
                en: "Type the name and the description of the project.",
            },
            {
                fa: "بخش‌های دیگر را پر کنید؛ بخش خالی نمی‌آید.",
                en: "Fill in the other sections; an empty section is left out.",
            },
            { fa: "README.md را کپی یا دانلود کنید.", en: "Copy or download README.md." },
        ],
        faq: [
            {
                question: {
                    fa: "README فارسی در GitHub راست‌چین است؟",
                    en: "Is a Persian README right-to-left on GitHub?",
                },
                answer: {
                    fa: "GitHub جهت هر بند را از نخستین حرف آن می‌شناسد، پس بندهای فارسی راست‌چین نمایش داده می‌شوند.",
                    en: "GitHub finds the direction of each paragraph from its first letter, so Persian paragraphs show right-to-left.",
                },
            },
        ],
    },
    example: "HandyWeb",
};

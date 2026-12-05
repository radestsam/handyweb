import type { ToolDefinition } from "@handyweb/core";

export const headingAnalyzerMeta: ToolDefinition = {
    id: "heading-analyzer",
    slug: "heading-analyzer",
    aliases: ["h1-h6-checker", "heading-checker", "html-outline-checker"],
    category: "developer",
    alsoIn: [],
    related: ["html-formatter", "html-preview"],
    tags: ["seo", "headings", "html", "accessibility", "outline"],
    title: { fa: "تحلیل سرتیترهای HTML", en: "Heading Checker" },
    seoTitle: {
        fa: "تحلیل سرتیترهای HTML (هدینگ h1 تا h6)",
        en: "Heading Checker for H1 to H6 Structure",
    },
    description: {
        fa: "کد HTML را بچسبانید تا ساختار سرتیترهای h1 تا h6 را ببینید. نبود h1، چند h1، پرش سطح، سرتیتر خالی و تکراری نشان داده می‌شود.",
        en: "Paste HTML to see the outline of its h1 to h6 headings. A missing h1, several h1 tags, skipped levels, and empty or repeated headings are flagged.",
    },
    keywords: {
        fa: ["بررسی سرتیتر", "بررسی هدینگ", "تگ h1", "ساختار سرتیتر html", "سرتیتر سئو"],
        en: [
            "heading checker",
            "h1 tag checker",
            "heading analyzer",
            "html heading structure",
            "seo headings",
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
    outputKinds: ["text", "structured"],
    limitations: {
        fa: "فقط تگ‌های h1 تا h6 در متن چسبانده‌شده خوانده می‌شوند. سرتیتری که جاوااسکریپت بعداً می‌سازد یا role=heading دیده نمی‌شود. ابزار صفحه را از وب نمی‌گیرد.",
        en: "Only the h1 to h6 tags in the pasted text are read. A heading that JavaScript adds later, and role=heading, are not seen. The tool does not fetch a page from the web.",
    },
    guide: {
        steps: [
            {
                fa: "کد HTML صفحه را بچسبانید.",
                en: "Paste the HTML of the page.",
            },
            {
                fa: "ساختار سرتیترها و هشدارها را بخوانید.",
                en: "Read the outline and the warnings.",
            },
            {
                fa: "سرتیترها را اصلاح کنید و دوباره بررسی کنید.",
                en: "Fix the headings, and check again.",
            },
        ],
        faq: [
            {
                question: { fa: "آیا چند h1 ممنوع است؟", en: "Is more than one h1 not allowed?" },
                answer: {
                    fa: "HTML اجازه می‌دهد، ولی یک h1 روشن‌ترین نشانه موضوع صفحه است و برای کاربران صفحه‌خوان هم ساده‌تر است. ابزار فقط هشدار می‌دهد.",
                    en: "HTML allows it. One h1 is the clearest sign of the page topic, and it is easier for screen reader users. The tool only warns.",
                },
            },
            {
                question: { fa: "چرا پرش سطح مشکل است؟", en: "Why is a skipped level a problem?" },
                answer: {
                    fa: "کاربران صفحه‌خوان با سرتیترها در صفحه جابه‌جا می‌شوند. پرش از h2 به h4 ساختار را گم می‌کند.",
                    en: "Screen reader users move through a page by its headings. A jump from h2 to h4 breaks the structure.",
                },
            },
        ],
    },
    example: "<h1>Title</h1><h2>Section</h2><h4>Detail</h4>",
};

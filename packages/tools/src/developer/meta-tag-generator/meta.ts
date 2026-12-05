import type { ToolDefinition } from "@handyweb/core";

export const metaTagGeneratorMeta: ToolDefinition = {
    id: "meta-tag-generator",
    slug: "meta-tag-generator",
    aliases: [
        "seo-meta-tags",
        "open-graph-generator",
        "og-tag-generator",
        "twitter-card-generator",
    ],
    category: "developer",
    alsoIn: [],
    related: ["pwa-manifest-generator", "url-parser"],
    tags: ["seo", "meta", "open-graph", "twitter-card", "canonical", "robots"],
    title: { fa: "ساخت متاتگ‌های سئو", en: "Meta Tag Generator" },
    seoTitle: {
        fa: "ساخت متاتگ‌های سئو، Open Graph و Twitter Card",
        en: "Meta Tag Generator for SEO and Open Graph",
    },
    description: {
        fa: "عنوان، توضیح، canonical، robots و برچسب‌های Open Graph و Twitter Card را بنویسید و کد HTML آماده را بگیرید. طول عنوان و توضیح هم بررسی می‌شود.",
        en: "Write your page title, description, canonical link, robots, Open Graph, and Twitter Card tags, then copy the HTML. Title and description lengths are checked.",
    },
    keywords: {
        fa: [
            "ساخت متاتگ",
            "متاتگ سئو",
            "تولید متا تگ",
            "متا تگ ساز",
            "تگ open graph",
            "twitter card",
        ],
        en: [
            "meta tag generator",
            "meta tags generator",
            "html meta tags",
            "seo meta tags",
            "open graph generator",
            "twitter card generator",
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
    outputKinds: ["text"],
    limitations: {
        fa: "حدهای طول، راهنمای رایج‌اند و نشان نمی‌دهند موتور جستجو دقیقاً چه چیزی را نمایش می‌دهد. ابزار نشانی‌ها را باز نمی‌کند و تصویر را نمی‌خواند.",
        en: "The length limits are common guidance. They do not show what a search engine will display. The tool does not open the URLs or read the image.",
    },
    guide: {
        steps: [
            {
                fa: "عنوان، توضیح و نشانی canonical صفحه را بنویسید.",
                en: "Type the title, the description, and the canonical URL of the page.",
            },
            {
                fa: "نشانی کامل تصویر اشتراک‌گذاری و نوع کارت را انتخاب کنید.",
                en: "Add the full URL of the share image, and pick the card type.",
            },
            {
                fa: "برچسب‌ها را کپی کنید و در <head> صفحه بگذارید.",
                en: "Copy the tags, and put them in the <head> of the page.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "canonical چه کاری می‌کند؟",
                    en: "What does the canonical link do?",
                },
                answer: {
                    fa: "به موتور جستجو می‌گوید نشانی اصلی صفحه کدام است، وقتی چند نشانی محتوای یکسان دارند. باید نشانی کامل با https باشد.",
                    en: "It tells a search engine which URL is the main one when several URLs show the same content. Use the full URL with https.",
                },
            },
            {
                question: {
                    fa: "noindex چه زمانی لازم است؟",
                    en: "When do I need noindex?",
                },
                answer: {
                    fa: "وقتی نمی‌خواهید صفحه در نتایج جستجو بیاید، مثل صفحه‌های داخلی یا آزمایشی. این برچسب مانع دیده‌شدن نشانی برای کسی که لینک را دارد نمی‌شود.",
                    en: "Use it when a page must stay out of search results, such as an internal or test page. It does not hide the page from a person who has the link.",
                },
            },
        ],
    },
    example: "HandyWeb Tools",
};

import type { ToolDefinition } from "@handyweb/core";

export const utmLinkBuilderMeta: ToolDefinition = {
    id: "utm-link-builder",
    slug: "utm-link-builder",
    aliases: ["utm-builder", "campaign-url-builder", "utm-generator"],
    category: "developer",
    alsoIn: [],
    related: ["url-parser", "url-encoding"],
    tags: ["seo", "utm", "marketing", "analytics", "url"],
    title: { fa: "ساخت لینک UTM", en: "UTM Link Builder" },
    seoTitle: {
        fa: "ساخت لینک UTM برای کمپین‌های تبلیغاتی",
        en: "UTM Link Builder for Campaign URLs",
    },
    description: {
        fa: "پارامترهای source، medium، campaign، term و content را به هر نشانی اضافه کنید و لینک کمپین آماده بگیرید. حرف بزرگ، فاصله و پارامتر تکراری هشدار می‌دهند.",
        en: "Add source, medium, campaign, term, and content parameters to any URL and copy the finished campaign link. Capital letters, spaces, and repeated parameters get a warning.",
    },
    keywords: {
        fa: ["ساخت لینک utm", "utm builder", "لینک کمپین", "پارامتر utm"],
        en: ["utm link builder", "utm generator", "campaign url builder", "utm parameters"],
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
        fa: "فقط نشانی‌های http و https پذیرفته می‌شوند. ابزار نشانی را باز نمی‌کند و نمی‌داند ابزار تحلیل شما کدام نام‌ها را انتظار دارد.",
        en: "Only http and https URLs are accepted. The tool does not open the URL, and it does not know which names your analytics tool expects.",
    },
    guide: {
        steps: [
            { fa: "نشانی صفحه مقصد را بنویسید.", en: "Type the URL of the landing page." },
            {
                fa: "source، medium و campaign را پر کنید؛ بقیه اختیاری‌اند.",
                en: "Fill source, medium, and campaign. The others are optional.",
            },
            { fa: "لینک ساخته‌شده را کپی کنید.", en: "Copy the finished link." },
        ],
        faq: [
            {
                question: {
                    fa: "چرا بهتر است همه مقدارها با حروف کوچک باشند؟",
                    en: "Why use lowercase for every value?",
                },
                answer: {
                    fa: "ابزارهایی مثل Google Analytics بین «Email» و «email» فرق می‌گذارند و گزارش را دو بخش می‌کنند.",
                    en: "Tools such as Google Analytics treat “Email” and “email” as two values, so a report splits in two.",
                },
            },
            {
                question: {
                    fa: "UTM را روی لینک‌های داخلی سایت بگذارم؟",
                    en: "Should I use UTM on internal links?",
                },
                answer: {
                    fa: "نه. UTM روی لینک داخلی منبع بازدید را عوض می‌کند و گزارش را خراب می‌کند. فقط برای لینک‌هایی بسازید که از بیرون سایت می‌آیند.",
                    en: "No. UTM on an internal link replaces the traffic source and breaks the report. Use it only on links that come from outside your site.",
                },
            },
        ],
    },
    example: "https://example.com/landing",
};

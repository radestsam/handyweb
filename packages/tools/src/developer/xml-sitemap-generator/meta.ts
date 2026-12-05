import type { ToolDefinition } from "@handyweb/core";

export const xmlSitemapGeneratorMeta: ToolDefinition = {
    id: "xml-sitemap-generator",
    slug: "xml-sitemap-generator",
    aliases: ["sitemap-generator", "sitemap-xml-generator", "create-sitemap"],
    category: "developer",
    alsoIn: [],
    related: ["xml-formatter"],
    tags: ["seo", "sitemap", "xml"],
    title: { fa: "ساخت نقشه سایت XML", en: "XML Sitemap Generator" },
    seoTitle: {
        fa: "ساخت نقشه سایت XML از فهرست نشانی‌ها",
        en: "XML Sitemap Generator from a URL List",
    },
    description: {
        fa: "فهرست نشانی‌ها را بچسبانید و فایل sitemap.xml بگیرید. نشانی‌های نامعتبر و تکراری، تاریخ اشتباه و نشانی از میزبان دیگر هشدار می‌دهند.",
        en: "Paste a list of URLs and get a sitemap.xml file. Invalid and repeated URLs, wrong dates, and URLs from another host get a warning.",
    },
    keywords: {
        fa: ["ساخت sitemap", "نقشه سایت xml", "sitemap.xml", "تولید نقشه سایت"],
        en: [
            "xml sitemap generator",
            "sitemap.xml generator",
            "create sitemap",
            "sitemap from urls",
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
        fa: "ابزار سایت را نمی‌خزد و فقط نشانی‌هایی را که می‌چسبانید می‌نویسد. فیلدهای changefreq و priority نوشته نمی‌شوند، چون موتورهای جستجو آن‌ها را نادیده می‌گیرند. هر فایل تا ۵۰٬۰۰۰ نشانی.",
        en: "The tool does not crawl a site. It writes only the URLs that you paste. It does not write changefreq or priority, because search engines ignore them. One file holds up to 50,000 URLs.",
    },
    guide: {
        steps: [
            {
                fa: "هر نشانی کامل را در یک خط بچسبانید. برای تاریخ، بعد از نشانی | و تاریخ را بنویسید.",
                en: "Paste one full URL on each line. For a date, add | and the date after the URL.",
            },
            {
                fa: "هشدارها را بخوانید و خط‌های بد را درست کنید.",
                en: "Read the warnings, and fix the bad lines.",
            },
            {
                fa: "sitemap.xml را دانلود کنید، در ریشه سایت بگذارید و نشانی آن را در robots.txt بنویسید.",
                en: "Download sitemap.xml, put it in the site root, and add its URL to robots.txt.",
            },
        ],
        faq: [
            {
                question: { fa: "lastmod چیست؟", en: "What is lastmod?" },
                answer: {
                    fa: "تاریخ آخرین تغییر مهم صفحه، مثل 2026-12-01. فقط وقتی بنویسید که درست باشد، چون گوگل به مقدار نادرست اعتماد نمی‌کند.",
                    en: "The date of the last significant change of a page, such as 2026-12-01. Add it only when it is true, because Google stops trusting a wrong value.",
                },
            },
            {
                question: {
                    fa: "چرا نشانی میزبان دیگر هشدار می‌دهد؟",
                    en: "Why does a URL from another host get a warning?",
                },
                answer: {
                    fa: "نقشه سایت باید فقط نشانی‌های همان میزبانی را داشته باشد که فایل روی آن قرار می‌گیرد.",
                    en: "A sitemap may list only URLs of the host that serves the file.",
                },
            },
        ],
    },
    example: "https://example.com/\nhttps://example.com/about | 2026-12-01",
};

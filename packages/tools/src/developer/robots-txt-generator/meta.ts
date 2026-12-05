import type { ToolDefinition } from "@handyweb/core";

export const robotsTxtGeneratorMeta: ToolDefinition = {
    id: "robots-txt-generator",
    slug: "robots-txt-generator",
    aliases: ["robots-generator", "robotstxt-generator", "create-robots-txt"],
    category: "developer",
    alsoIn: [],
    related: ["glob-tester"],
    tags: ["seo", "robots", "crawler", "sitemap"],
    title: { fa: "ساخت robots.txt", en: "Robots.txt Generator" },
    seoTitle: {
        fa: "ساخت robots.txt با ویرایشگر ساده",
        en: "Robots.txt Generator and Rule Editor",
    },
    description: {
        fa: "برای هر خزنده قانون Allow و Disallow بنویسید، نشانی نقشه سایت را اضافه کنید و فایل robots.txt را دانلود کنید. پیش‌تنظیم برای مسدودکردن خزنده‌های هوش مصنوعی هم هست.",
        en: "Write Allow and Disallow rules for each crawler, add your sitemap URL, and download the robots.txt file. A preset blocks the common AI crawlers.",
    },
    keywords: {
        fa: ["ساخت robots.txt", "فایل robots", "مسدود کردن خزنده", "disallow"],
        en: ["robots.txt generator", "create robots.txt", "block crawlers", "disallow rules"],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["structured"],
    outputKinds: ["text", "file"],
    limitations: {
        fa: "robots.txt فقط به خزنده‌هایی که از آن پیروی می‌کنند پیشنهاد می‌دهد و صفحه را پنهان یا محافظت نمی‌کند. گوگل مقدار Crawl-delay را نادیده می‌گیرد.",
        en: "A robots.txt file only asks crawlers that follow it. It does not hide or protect a page. Google ignores Crawl-delay.",
    },
    guide: {
        steps: [
            {
                fa: "پیش‌تنظیم را انتخاب کنید یا قانون‌ها را با دست بنویسید.",
                en: "Pick a preset, or write the rules by hand.",
            },
            {
                fa: "نشانی کامل نقشه سایت را اضافه کنید.",
                en: "Add the full URL of your sitemap.",
            },
            {
                fa: "فایل را دانلود کنید و در ریشه سایت، با نشانی /robots.txt، بگذارید.",
                en: "Download the file, and put it in the site root so it is served at /robots.txt.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "Disallow خالی یعنی چه؟",
                    en: "What does an empty Disallow mean?",
                },
                answer: {
                    fa: "یعنی خزنده می‌تواند همه مسیرها را بخواند. Disallow با مقدار / همه سایت را مسدود می‌کند.",
                    en: "It means the crawler may fetch every path. Disallow with the value / blocks the whole site.",
                },
            },
            {
                question: {
                    fa: "آیا robots.txt صفحه را از نتایج جستجو حذف می‌کند؟",
                    en: "Does robots.txt remove a page from search results?",
                },
                answer: {
                    fa: "نه لزوماً. صفحه‌ای که مسدود شده ممکن است با نشانی‌اش در نتایج بماند. برای حذف از نتایج از noindex استفاده کنید.",
                    en: "Not always. A blocked page can still appear with its URL. Use noindex to keep a page out of results.",
                },
            },
        ],
    },
    example: "Googlebot",
};

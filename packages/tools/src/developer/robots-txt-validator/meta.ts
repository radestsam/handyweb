import type { ToolDefinition } from "@handyweb/core";

export const robotsTxtValidatorMeta: ToolDefinition = {
    id: "robots-txt-validator",
    slug: "robots-txt-validator",
    aliases: ["robots-tester", "robots-txt-tester", "robots-checker"],
    category: "developer",
    alsoIn: [],
    related: ["glob-tester"],
    tags: ["seo", "robots", "crawler", "validator"],
    title: { fa: "بررسی و آزمون robots.txt", en: "Robots.txt Validator" },
    seoTitle: {
        fa: "بررسی و آزمون robots.txt برای هر مسیر",
        en: "Robots.txt Validator and Path Tester",
    },
    description: {
        fa: "فایل robots.txt را بچسبانید تا خطاهای هر خط نشان داده شود، سپس چند مسیر را برای یک خزنده آزمایش کنید و ببینید کدام قانون اعمال می‌شود.",
        en: "Paste a robots.txt file to see the problems on each line. Then test paths for one crawler and see which rule applies.",
    },
    keywords: {
        fa: ["بررسی robots.txt", "آزمون robots.txt", "تست disallow", "خطای robots"],
        en: [
            "robots.txt validator",
            "robots.txt tester",
            "test robots.txt",
            "check disallow rules",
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
    outputKinds: ["structured"],
    limitations: {
        fa: "قانون‌ها طبق RFC 9309 خوانده می‌شوند. ابزار فایل را از سایت نمی‌گیرد؛ متن را خودتان بچسبانید. موتورهای جستجو ممکن است فایل‌های غیرعادی را متفاوت بخوانند.",
        en: "The rules follow RFC 9309. The tool does not fetch the file from a site, so paste the text. Search engines may read an unusual file in a different way.",
    },
    guide: {
        steps: [
            {
                fa: "متن robots.txt را بچسبانید.",
                en: "Paste the robots.txt text.",
            },
            {
                fa: "نام خزنده را بنویسید، مثلاً Googlebot.",
                en: "Type the crawler name, for example Googlebot.",
            },
            {
                fa: "مسیرها را بنویسید (هر خط یکی) و نتیجه و قانون اعمال‌شده را ببینید.",
                en: "Type the paths, one on each line, and read the result and the rule that applied.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "اگر چند قانون با یک مسیر جور شوند چه می‌شود؟",
                    en: "What happens when several rules match a path?",
                },
                answer: {
                    fa: "قانونی که الگوی بلندتری دارد برنده است. اگر طول برابر باشد، Allow برنده است.",
                    en: "The rule with the longest pattern wins. If the lengths are equal, Allow wins.",
                },
            },
            {
                question: {
                    fa: "چرا گروه * اعمال نشد؟",
                    en: "Why did the * group not apply?",
                },
                answer: {
                    fa: "اگر گروهی با نام همان خزنده وجود داشته باشد، فقط آن گروه خوانده می‌شود و گروه * نادیده می‌ماند.",
                    en: "When a group names the crawler, only that group is read, and the * group is ignored.",
                },
            },
        ],
    },
    example: "User-agent: *\nDisallow: /admin/\nAllow: /admin/public/\n",
};

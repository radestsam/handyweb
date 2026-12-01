import type { ToolDefinition } from "@handyweb/core";

/** A guide page for `nw interference`. It builds the command and sends nothing. */
export const nwInterferenceCheckMeta: ToolDefinition = {
    id: "nw-interference-check",
    slug: "nw-interference-check",
    aliases: [],
    category: "network",
    alsoIn: ["developer"],
    related: ["nw-dns-test", "nw-diagnose", "nw-command-builder"],
    tags: ["nw", "nwrk", "network"],
    title: {
        fa: "تست دست‌کاری شبکه و فیلترینگ با nw",
        en: "Check for Network Interference with nw",
    },
    seoTitle: {
        fa: "تست دست‌کاری شبکه و فیلترینگ با nw",
        en: "Check for Network Interference with nw",
    },
    description: {
        fa: "فرمان nw security interference را بسازید. جواب DNS، اتصال TLS و جواب HTTP را مقایسه می‌کند تا نشانه‌های دست‌کاری را پیدا کند.",
        en: "Build the nw security interference command. It compares DNS answers, TLS connections, and HTTP replies to find signs of tampering.",
    },
    keywords: {
        fa: ["دست‌کاری dns", "فیلترینگ", "تست فیلترینگ", "دست‌کاری شبکه"],
        en: [
            "dns tampering check",
            "network interference",
            "sni blocking test",
            "censorship measurement",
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
    outputKinds: ["text"],
    limits: { maxInputBytes: 10_000 },
    limitations: {
        fa: "این صفحه فقط فرمان را می‌سازد و هیچ آزمونی اجرا نمی‌کند. برای اجرا باید nw را روی دستگاه خود نصب کنید. فرمان‌ها از مستندات nwrk.ir برای نسخه 0.5 آمده‌اند.",
        en: "This page only builds the command. It runs no test. To run it, install nw on your own device. The commands come from the nwrk.ir docs for version 0.5.",
    },
    guide: {
        steps: [
            { fa: "دامنه را بنویسید.", en: "Type the domain." },
            {
                fa: "دست‌کم دو سرور DNS بنویسید تا پاسخ‌ها مقایسه شوند.",
                en: "Add at least two DNS servers, so nw can compare their answers.",
            },
            {
                fa: "فرمان را کپی و اجرا کنید و کد یافته‌ها را بخوانید.",
                en: "Copy and run the command. Then read the finding codes.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "یافته به معنای اثبات دست‌کاری است؟",
                    en: "Does a finding prove tampering?",
                },
                answer: {
                    fa: "نه. یافته نشانه است. اطمینان از یک اندازه‌گیری هرگز «زیاد» نمی‌شود.",
                    en: "No. A finding is a sign, not proof. One test never gives high confidence.",
                },
            },
            {
                question: { fa: "اگر یافته‌ای نبود چه؟", en: "What if there is no finding?" },
                answer: {
                    fa: "به معنای «همه‌چیز سالم است» نیست. شاید شواهد کافی نبوده. کد INTERFERENCE_INSUFFICIENT_EVIDENCE را ببینید.",
                    en: "It does not always mean that all is fine. nw may not have enough evidence. Look for the code INTERFERENCE_INSUFFICIENT_EVIDENCE.",
                },
            },
        ],
    },
    externalLink: {
        href: "https://nwrk.ir",
        label: "nwrk.ir",
        icon: "terminal",
        title: {
            fa: "دست‌کاری شبکه را با nw بررسی کنید",
            en: "Look for network tampering with nw",
        },
        text: {
            fa: "nw security interference جواب DNS، TLS و HTTP را روی دستگاه خودتان مقایسه می‌کند. nw ابزار خط فرمانی از سازنده HandyWeb است.",
            en: "nw security interference compares DNS, TLS, and HTTP answers on your own device. nw is a command-line tool by the creator of HandyWeb.",
        },
        action: { fa: "نصب nw", en: "Install nw" },
    },
    example: "example.com",
};

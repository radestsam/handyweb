import type { ToolDefinition } from "@handyweb/core";

/** A guide page for `nw diagnose`. It builds the command and sends nothing. */
export const nwDiagnoseMeta: ToolDefinition = {
    id: "nw-diagnose",
    slug: "nw-diagnose",
    aliases: [],
    category: "network",
    alsoIn: ["developer"],
    related: ["nw-dns-test", "nw-iran-check", "nw-command-builder"],
    tags: ["nw", "nwrk", "network"],
    title: { fa: "عیب‌یابی باز نشدن سایت با nw", en: "Diagnose Why a Website Won't Load with nw" },
    seoTitle: {
        fa: "عیب‌یابی باز نشدن سایت با nw: فرمان و نتیجه",
        en: "Diagnose Why a Website Won't Load with nw",
    },
    description: {
        fa: "فرمان nw diagnose را بسازید. این فرمان DNS، TCP، TLS و HTTP را یکی‌یکی تست می‌کند و اولین مرحله خراب را نشان می‌دهد. پس می‌فهمید مشکل کجاست.",
        en: "Build the nw diagnose command. It tests DNS, TCP, TLS, and HTTP one by one and shows the first step that fails, so you know where the problem is.",
    },
    keywords: {
        fa: ["چرا سایت باز نمی‌شود", "سایت باز نمی‌شود", "عیب‌یابی اتصال", "تست اتصال به سایت"],
        en: [
            "website not loading",
            "why can't i open a website",
            "diagnose connection",
            "dns tcp tls http test",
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
            {
                fa: "دامنه، دامنه:درگاه یا نشانی کامل را بنویسید.",
                en: "Type a domain, domain:port, or a full URL.",
            },
            {
                fa: "اگر بررسی ژرف‌تری می‌خواهید، حالت را عوض کنید.",
                en: "Pick a deeper profile if you want a longer check.",
            },
            {
                fa: "فرمان را کپی و اجرا کنید و نخستین لایه‌ای را که ok نیست پیدا کنید.",
                en: "Copy the command and run it. Find the first step that is not ok.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "نتیجه FAIL یعنی همیشه سایت خراب است؟",
                    en: "Does FAIL always mean the site is broken?",
                },
                answer: {
                    fa: "نه. FAIL می‌گوید آن لایه از دستگاه شما به مقصد کار نکرد. علت می‌تواند سایت، مسیر شبکه یا دست‌کاری باشد. بخش فرضیه‌ها علت‌های ممکن را می‌گوید.",
                    en: "No. FAIL says that step did not work from your device to the target. The cause can be the site, the network, or interference. The hypotheses section lists the possible causes.",
                },
            },
            {
                question: { fa: "پس از diagnose چه کنم؟", en: "What do I do after diagnose?" },
                answer: {
                    fa: "اگر لایه DNS خراب بود، آزمون DNS را با چند سرور انجام دهید. اگر مشکل در اتصال خارجی بود، nw doctor --region ir را بزنید.",
                    en: "If the DNS step failed, run the DNS test with several servers. If foreign sites do not open, run nw doctor --region ir.",
                },
            },
        ],
    },
    externalLink: {
        href: "https://nwrk.ir",
        label: "nwrk.ir",
        icon: "terminal",
        title: {
            fa: "علت باز نشدن سایت را با nw پیدا کنید",
            en: "Find why a site won't load with nw",
        },
        text: {
            fa: "nw diagnose به ترتیب DNS، TCP، TLS و HTTP را تست می‌کند و اولین مرحله خراب را نشان می‌دهد. nw ابزار خط فرمانی از سازنده HandyWeb است.",
            en: "nw diagnose tests DNS, TCP, TLS, and HTTP in order and shows the first step that fails. nw is a command-line tool by the creator of HandyWeb.",
        },
        action: { fa: "نصب nw", en: "Install nw" },
    },
    example: "example.com",
};

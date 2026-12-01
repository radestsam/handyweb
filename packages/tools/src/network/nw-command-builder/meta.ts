import type { ToolDefinition } from "@handyweb/core";

export const nwCommandBuilderMeta: ToolDefinition = {
    id: "nw-command-builder",
    slug: "nw-command-builder",
    aliases: ["nw-command", "nwrk-command-builder", "network-diagnostic-command"],
    category: "network",
    alsoIn: ["developer"],
    related: ["ip-calculator", "http-status"],
    tags: ["nw", "nwrk", "dns", "tls", "traceroute", "network", "diagnose"],
    title: { fa: "ساخت فرمان nw", en: "nw Command Builder" },
    seoTitle: {
        fa: "ساخت فرمان nw برای تست DNS، TLS و اتصال",
        en: "nw Command Builder for DNS and TLS Tests",
    },
    description: {
        fa: "فرمان درست nw را برای تست DNS، TCP، TLS و HTTP، ردیابی مسیر یا پیدا کردن علت قطعی اتصال بسازید. یاد بگیرید خروجی را چطور بخوانید.",
        en: "Build the exact nw command to test DNS, TCP, TLS, or HTTP, trace a path, or find why a connection fails. Learn how to read the result and the exit code.",
    },
    keywords: {
        fa: [
            "عیب‌یابی شبکه",
            "تست dns",
            "بررسی tls",
            "ردیابی مسیر",
            "traceroute",
            "ping",
            "nw",
            "nwrk",
            "قطعی اینترنت",
        ],
        en: [
            "nw command",
            "nwrk",
            "dns lookup command",
            "tls check command",
            "traceroute command",
            "network diagnostic",
            "internet interference check",
            "check dns resolvers",
        ],
    },
    presets: [
        {
            id: "diagnose",
            title: { fa: "تشخیص اتصال به یک سایت", en: "Diagnose a connection to a site" },
            keywords: {
                fa: ["چرا سایت باز نمی‌شود", "عیب‌یابی اتصال"],
                en: ["why website not loading", "diagnose connection"],
            },
            options: { check: "diagnose" },
        },
        {
            id: "doctor-ir",
            title: { fa: "بررسی اینترنت ایران", en: "Check internet access in Iran" },
            keywords: {
                fa: ["بررسی اینترنت ایران", "اینترنت بین‌الملل", "قطعی اینترنت"],
                en: ["iran internet check", "iran connectivity test"],
            },
            options: { check: "doctor", region: "ir" },
        },
        {
            id: "dns",
            title: { fa: "تست DNS", en: "DNS lookup test" },
            keywords: {
                fa: ["تست dns", "مقایسه سرور dns"],
                en: ["dns lookup", "compare dns resolvers"],
            },
            options: { check: "dns" },
        },
        {
            id: "tls",
            title: { fa: "بررسی گواهی TLS", en: "TLS certificate check" },
            keywords: {
                fa: ["بررسی گواهی ssl", "بررسی tls"],
                en: ["ssl certificate check", "tls handshake test"],
            },
            options: { check: "tls" },
        },
        {
            id: "trace",
            title: { fa: "ردیابی مسیر", en: "Trace the path" },
            keywords: {
                fa: ["traceroute", "ردیابی مسیر شبکه"],
                en: ["traceroute", "ping and mtu"],
            },
            options: { check: "trace" },
        },
        {
            id: "interference",
            title: { fa: "بررسی دست‌کاری شبکه", en: "Check for network interference" },
            keywords: {
                fa: ["فیلترینگ", "دست‌کاری dns"],
                en: ["dns tampering", "network interference"],
            },
            options: { check: "interference" },
        },
        {
            id: "network",
            title: { fa: "نمایش شبکه این دستگاه", en: "Show this device's network" },
            keywords: { fa: ["تنظیمات شبکه"], en: ["network setup", "dns servers on this device"] },
            options: { check: "network" },
        },
    ],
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
        fa: "این صفحه فقط فرمان را می‌سازد. هیچ تستی اجرا نمی‌شود. برای اجرا باید nw را روی دستگاه خود نصب کنید. فرمان‌ها از مستندات nwrk.ir برای نسخه 0.5 آمده‌اند.",
        en: "This page only builds the command. It runs no test. To run it, install nw on your own device. The commands come from the nwrk.ir docs for version 0.5.",
    },
    guide: {
        steps: [
            { fa: "نوع بررسی را برگزینید.", en: "Pick the check." },
            {
                fa: "مقصد را بنویسید و در صورت نیاز سرور DNS را اضافه کنید.",
                en: "Type the target. Add DNS servers if you need them.",
            },
            {
                fa: "فرمان را کپی کنید و در ترمینال خود اجرا کنید.",
                en: "Copy the command and run it in your terminal.",
            },
            {
                fa: "بخش «خروجی را چگونه بخوانیم» را ببینید.",
                en: "Read the section on how to read the result.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "این صفحه تست را اجرا می‌کند؟",
                    en: "Does this page run the test?",
                },
                answer: {
                    fa: "نه. صفحه فقط متن فرمان را می‌سازد. تست را خودتان با برنامه nw در ترمینال اجرا می‌کنید.",
                    en: "No. The page only builds the text of the command. You run the test yourself with the nw program in your terminal.",
                },
            },
            {
                question: { fa: "nw چیست؟", en: "What is nw?" },
                answer: {
                    fa: "ابزاری خط فرمان و متن‌باز (MIT) برای اندازه‌گیری شبکه. نصب و مستندات آن در nwrk.ir است.",
                    en: "A free, open-source (MIT) command-line tool that tests a network. Its install guide and docs are on nwrk.ir.",
                },
            },
            {
                question: {
                    fa: "کدام بررسی را برای «سایت باز نمی‌شود» بزنم؟",
                    en: "Which check do I run when a site does not open?",
                },
                answer: {
                    fa: "با diagnose شروع کنید. نخستین لایه خراب (DNS، TCP، TLS یا HTTP) را نشان می‌دهد. اگر مشکل به اینترنت بین‌الملل برمی‌گردد، doctor با --region ir کمک می‌کند.",
                    en: "Start with diagnose. It shows the first step that fails (DNS, TCP, TLS, or HTTP). If foreign sites do not open, try doctor with --region ir.",
                },
            },
        ],
    },
    externalLink: {
        href: "https://nwrk.ir",
        label: "nwrk.ir",
        icon: "terminal",
        title: {
            fa: "nw را نصب کنید و فرمان‌ها را اجرا کنید",
            en: "Install nw and run your commands",
        },
        text: {
            fa: "nw تست DNS، TCP، TLS و HTTP، ردیابی مسیر و عیب‌یابی را پوشش می‌دهد و نسخه آماده برای لینوکس، macOS و ویندوز دارد. nw از سازنده HandyWeb است.",
            en: "nw covers DNS, TCP, TLS, and HTTP tests, path tracing, and diagnosis. It has builds for Linux, macOS, and Windows. nw is by the creator of HandyWeb.",
        },
        action: { fa: "نصب nw", en: "Install nw" },
    },
    example: "example.com",
};

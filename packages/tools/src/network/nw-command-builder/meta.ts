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
        fa: "ساخت فرمان nw برای آزمون DNS، TLS و اتصال",
        en: "nw Command Builder for DNS and TLS Tests",
    },
    description: {
        fa: "فرمان درست ابزار nw از nwrk.ir را برای آزمون DNS، TCP، TLS، HTTP، ردیابی مسیر، بررسی دست‌کاری و عیب‌یابی اتصال بسازید و بخوانید خروجی یعنی چه.",
        en: "Build the exact command for nw from nwrk.ir to test DNS, TCP, TLS, HTTP, trace a path, check for interference, or diagnose a connection, and learn how to read the result.",
    },
    keywords: {
        fa: [
            "عیب‌یابی شبکه",
            "آزمون dns",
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
            title: { fa: "آزمون DNS", en: "DNS lookup test" },
            keywords: {
                fa: ["آزمون dns", "مقایسه سرور dns"],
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
        fa: "این صفحه فقط فرمان را می‌سازد. هیچ آزمونی اجرا نمی‌شود. برای اجرا باید nw را روی دستگاه خود نصب کنید. فرمان‌ها از مستندات nwrk.ir برای نسخه 0.5 آمده‌اند.",
        en: "This page only builds the command. It runs no test. To run it, install nw on your own device. The commands come from the nwrk.ir docs for version 0.5.",
    },
    guide: {
        steps: [
            { fa: "نوع بررسی را برگزینید.", en: "Choose the check." },
            {
                fa: "مقصد را بنویسید و در صورت نیاز سرور DNS را اضافه کنید.",
                en: "Enter the target, and add DNS resolvers if you need them.",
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
                    fa: "این صفحه آزمون را اجرا می‌کند؟",
                    en: "Does this page run the test?",
                },
                answer: {
                    fa: "نه. صفحه فقط متن فرمان را می‌سازد. آزمون روی دستگاه شما و با برنامه nw انجام می‌شود، پس مقصد و نتیجه هرگز به HandyWeb نمی‌رسند.",
                    en: "No. The page only builds the text of the command. The test runs on your device with the nw program, so the target and the result never reach HandyWeb.",
                },
            },
            {
                question: { fa: "nw چیست؟", en: "What is nw?" },
                answer: {
                    fa: "ابزاری خط فرمان و متن‌باز (MIT) برای اندازه‌گیری شبکه. نصب و مستندات آن در nwrk.ir است.",
                    en: "An open-source (MIT) command-line tool that measures a network. Its install guide and docs are on nwrk.ir.",
                },
            },
            {
                question: {
                    fa: "کدام بررسی را برای «سایت باز نمی‌شود» بزنم؟",
                    en: "Which check do I run when a site does not open?",
                },
                answer: {
                    fa: "با diagnose شروع کنید. نخستین لایه خراب (DNS، TCP، TLS یا HTTP) را نشان می‌دهد. اگر مشکل به اینترنت بین‌الملل برمی‌گردد، doctor با --region ir کمک می‌کند.",
                    en: "Start with diagnose. It names the first failing layer (DNS, TCP, TLS, or HTTP). If the problem is international access, doctor with --region ir helps.",
                },
            },
        ],
    },
    externalLink: {
        href: "https://nwrk.ir",
        label: "nwrk.ir",
        text: {
            fa: "ابزار nw و مستندات آن از همان سازنده HandyWeb است:",
            en: "The nw tool and its docs are by the creator of HandyWeb:",
        },
    },
    example: "example.com",
};

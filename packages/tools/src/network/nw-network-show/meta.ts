import type { ToolDefinition } from "@handyweb/core";

/** A guide page for `nw network`. It builds the command and sends nothing. */
export const nwNetworkShowMeta: ToolDefinition = {
    id: "nw-network-show",
    slug: "nw-network-show",
    aliases: [],
    category: "network",
    alsoIn: ["developer"],
    related: ["nw-iran-check", "ip-ranges", "nw-command-builder"],
    tags: ["nw", "nwrk", "network"],
    title: { fa: "نمایش تنظیمات شبکه با nw", en: "Show Network Settings with nw" },
    seoTitle: {
        fa: "نمایش تنظیمات شبکه با nw: فرمان",
        en: "Show Network Settings with nw: Command",
    },
    description: {
        fa: "فرمان nw network show را بسازید تا کارت‌های شبکه، مسیرها، سرورهای DNS و پروکسی دستگاه خود را ببینید. پیش از گزارش یک مشکل شبکه به کار می‌آید.",
        en: "Build the nw network show command to see the network cards, routes, DNS servers, and proxy of your own device. Useful before you report a network problem.",
    },
    keywords: {
        fa: ["تنظیمات شبکه", "سرور dns دستگاه", "مسیرهای شبکه", "تنظیمات پروکسی"],
        en: [
            "show network settings",
            "dns servers on this device",
            "network interfaces and routes",
            "proxy settings check",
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
            { fa: "فرمان را کپی کنید.", en: "Copy the command." },
            { fa: "در ترمینال خود اجرا کنید.", en: "Run it in your terminal." },
            {
                fa: "پیش از گذاشتن خروجی در پیام یا گزارش، نشانی‌ها را پاک کنید.",
                en: "Remove the addresses before you paste the output in a message or a report.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "این فرمان چه چیزی نشان می‌دهد؟",
                    en: "What does this command show?",
                },
                answer: {
                    fa: "رابط‌های شبکه، مسیرها، سرورهای DNS و پروکسی همین دستگاه. فقط می‌خواند و چیزی تغییر نمی‌دهد.",
                    en: "The network interfaces, routes, DNS servers, and proxies of this device. It only reads. It changes nothing.",
                },
            },
            {
                question: { fa: "زیرفرمان‌ها چه هستند؟", en: "What are the subcommands?" },
                answer: {
                    fa: "interfaces، routes (نه روی ویندوز)، dns-config و proxy.",
                    en: "interfaces, routes (not on Windows), dns-config, and proxy.",
                },
            },
        ],
    },
    externalLink: {
        href: "https://nwrk.ir",
        label: "nwrk.ir",
        icon: "terminal",
        title: { fa: "تنظیمات شبکه را با nw ببینید", en: "See your network settings with nw" },
        text: {
            fa: "nw network show کارت‌های شبکه، مسیرها، سرورهای DNS و پروکسی را در ترمینال نشان می‌دهد. nw ابزار خط فرمانی از سازنده HandyWeb است.",
            en: "nw network show lists your adapters, routes, DNS servers, and proxies from the terminal. nw is a command-line tool by the creator of HandyWeb.",
        },
        action: { fa: "نصب nw", en: "Install nw" },
    },
};

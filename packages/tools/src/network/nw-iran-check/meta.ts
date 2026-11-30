import type { ToolDefinition } from "@handyweb/core";

/** A guide page for `nw doctor`. It builds the command and sends nothing. */
export const nwIranCheckMeta: ToolDefinition = {
    id: "nw-iran-check",
    slug: "nw-iran-check",
    aliases: [],
    category: "network",
    alsoIn: ["developer"],
    related: ["nw-diagnose", "nw-network-show", "nw-command-builder"],
    tags: ["nw", "nwrk", "network"],
    title: { fa: "بررسی اینترنت ایران با nw", en: "Check Internet Access in Iran with nw" },
    seoTitle: {
        fa: "بررسی اینترنت ایران با nw: فرمان و نتیجه",
        en: "Check Internet Access in Iran with nw: Command",
    },
    description: {
        fa: "فرمان nw doctor --region ir را بسازید تا ببینید مشکل از دستگاه شماست، از سایت‌های داخلی، یا از اینترنت بین‌الملل، و حکم آن را بخوانید.",
        en: "Build the nw doctor --region ir command to see if the problem is your device, the domestic sites, or international access, and learn to read the verdict.",
    },
    keywords: {
        fa: [
            "بررسی اینترنت ایران",
            "اینترنت بین‌الملل قطع است",
            "قطعی اینترنت",
            "تست اتصال به اینترنت جهانی",
        ],
        en: [
            "iran internet check",
            "iran connectivity test",
            "international internet down iran",
            "nw doctor",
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
                fa: "اگر می‌خواهید، یک سرور DNS بنویسید. می‌توانید خالی بگذارید.",
                en: "If you want, add a DNS server. You can leave it empty.",
            },
            {
                fa: "فرمان را کپی و در ترمینال اجرا کنید.",
                en: "Copy the command and run it in your terminal.",
            },
            {
                fa: "حکم پایانی را بخوانید: local، domestic، international و غیره.",
                en: "Read the final verdict: local, domestic, international, and so on.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "حکم international یعنی چه؟",
                    en: "What does the verdict international mean?",
                },
                answer: {
                    fa: "یعنی هدف‌های خارجی به دستگاه شما نرسیدند ولی هدف‌های داخلی رسیدند. مشکل در مسیر به اینترنت جهانی است، نه در دستگاه شما.",
                    en: "International targets did not answer from your device, but domestic ones did. The problem is on the path to the global internet, not on your device.",
                },
            },
            {
                question: { fa: "این فرمان داده‌ای می‌فرستد؟", en: "Does this command send data?" },
                answer: {
                    fa: "برای هر هدف مرجع یک درخواست HTTPS می‌فرستد. تنظیمات شبکه خود دستگاه بدون فرستادن بسته خوانده می‌شود. HandyWeb هیچ چیزی نمی‌فرستد.",
                    en: "It sends one HTTPS request to each reference target. The network setup of the device is read without sending packets. HandyWeb sends nothing.",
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
    example: "1.1.1.1",
};

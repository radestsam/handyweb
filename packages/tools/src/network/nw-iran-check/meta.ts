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
        en: "Check Internet Access in Iran with nw",
    },
    description: {
        fa: "فرمان nw doctor را برای ایران بسازید. دستگاه شما، سایت‌های داخلی و سایت‌های خارجی را چک می‌کند و یک نتیجه روشن می‌دهد.",
        en: "Build the nw doctor command for Iran. It checks your device, domestic sites, and foreign sites, and gives one clear result.",
    },
    keywords: {
        fa: ["بررسی اینترنت ایران", "اینترنت بین‌الملل قطع است", "قطعی اینترنت", "تست اینترنت"],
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
                en: "Add a DNS server if you want. You can leave it empty.",
            },
            {
                fa: "فرمان را کپی و در ترمینال اجرا کنید.",
                en: "Copy the command. Run it in your terminal.",
            },
            {
                fa: "حکم پایانی را بخوانید: local، domestic، international و غیره.",
                en: "Read the result at the end: local, domestic, international, and so on.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "حکم international یعنی چه؟",
                    en: "What does the result international mean?",
                },
                answer: {
                    fa: "یعنی سایت‌های خارجی از دستگاه شما باز نشدند ولی سایت‌های داخلی باز شدند. مشکل در مسیر اینترنت جهانی است، نه در دستگاه شما.",
                    en: "Foreign sites did not open from your device, but domestic sites did. The problem is on the way to the global internet, not on your device.",
                },
            },
            {
                question: {
                    fa: "این فرمان در شبکه چه می‌کند؟",
                    en: "What does this command do on the network?",
                },
                answer: {
                    fa: "برای هر هدف مرجع یک درخواست HTTPS می‌فرستد. تنظیمات شبکه خود دستگاه را بدون فرستادن بسته می‌خواند.",
                    en: "It sends one HTTPS request to each reference target. It reads the network setup of your device without sending packets.",
                },
            },
        ],
    },
    externalLink: {
        href: "https://nwrk.ir",
        label: "nwrk.ir",
        icon: "terminal",
        title: {
            fa: "بررسی اینترنت ایران را با nw اجرا کنید",
            en: "Run the Iran internet check with nw",
        },
        text: {
            fa: "nw doctor دستگاه، سایت‌های داخلی و سایت‌های خارجی را یک‌جا تست می‌کند. nw ابزار خط فرمانی از سازنده HandyWeb است.",
            en: "nw doctor tests your device, local sites, and foreign sites in one run. nw is a command-line tool by the creator of HandyWeb.",
        },
        action: { fa: "نصب nw", en: "Install nw" },
    },
    example: "1.1.1.1",
};

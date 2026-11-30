import type { ToolDefinition } from "@handyweb/core";

/** A guide page for `nw dns`. It builds the command and sends nothing. */
export const nwDnsTestMeta: ToolDefinition = {
    id: "nw-dns-test",
    slug: "nw-dns-test",
    aliases: [],
    category: "network",
    alsoIn: ["developer"],
    related: ["ip-calculator", "nw-diagnose", "nw-command-builder"],
    tags: ["nw", "nwrk", "network"],
    title: { fa: "آزمون DNS با nw", en: "DNS Lookup with nw" },
    seoTitle: {
        fa: "آزمون DNS با nw: فرمان و خواندن نتیجه",
        en: "DNS Lookup with nw: Command and How to Read It",
    },
    description: {
        fa: "فرمان nw را برای پرسیدن یک دامنه از چند سرور DNS بسازید، با UDP، TCP، DoT یا DoH، و بخوانید کد خطای dns.nxdomain یا dns.timeout یعنی چه.",
        en: "Build the nw command that asks one or more DNS servers about a domain, over UDP, TCP, DoT, or DoH, and learn what dns.nxdomain and dns.timeout mean.",
    },
    keywords: {
        fa: ["آزمون dns", "بررسی dns", "مقایسه سرور dns", "dns lookup", "dot و doh"],
        en: [
            "dns lookup",
            "check dns",
            "compare dns resolvers",
            "dns over tls test",
            "dns over https test",
            "nxdomain meaning",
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
            { fa: "دامنه را بنویسید.", en: "Enter the domain." },
            {
                fa: "اگر می‌خواهید سرورهای DNS را مقایسه کنید، هر کدام را در یک خط بنویسید.",
                en: "To compare DNS servers, write each one on its own line.",
            },
            {
                fa: "فرمان را کپی و در ترمینال اجرا کنید.",
                en: "Copy the command and run it in your terminal.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا چند سرور DNS را کنار هم بگذارم؟",
                    en: "Why test several DNS servers?",
                },
                answer: {
                    fa: "اگر پاسخ‌ها فرق داشته باشند، یا یک سرور جواب ندهد، مشکل از همان سرور یا مسیر آن است، نه از دامنه.",
                    en: "If the answers differ, or one server does not answer, the problem is that server or its path, not the domain.",
                },
            },
            {
                question: { fa: "DoT و DoH چیستند؟", en: "What are DoT and DoH?" },
                answer: {
                    fa: "DoT (با tls://) و DoH (با https://) پرسش DNS را رمزگذاری می‌کنند. nw هر دو را پشتیبانی می‌کند.",
                    en: "DoT (with tls://) and DoH (with https://) encrypt the DNS question. nw supports both.",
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

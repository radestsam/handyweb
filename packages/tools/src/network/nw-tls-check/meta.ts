import type { ToolDefinition } from "@handyweb/core";

/** A guide page for `nw tls`. It builds the command and sends nothing. */
export const nwTlsCheckMeta: ToolDefinition = {
    id: "nw-tls-check",
    slug: "nw-tls-check",
    aliases: [],
    category: "network",
    alsoIn: ["developer"],
    related: ["pem-decoder", "nw-diagnose", "nw-command-builder"],
    tags: ["nw", "nwrk", "network"],
    title: { fa: "بررسی گواهی SSL و TLS با nw", en: "TLS Certificate Check with nw" },
    seoTitle: {
        fa: "بررسی گواهی SSL و TLS با nw: فرمان",
        en: "TLS Certificate Check with nw: Command",
    },
    description: {
        fa: "فرمان nw را بسازید تا اتصال TLS و گواهی SSL یک سایت را چک کند. معنی خطاهای گواهی تمام‌شده، نامعتبر و نام اشتباه را یاد بگیرید.",
        en: "Build the nw command that checks the TLS connection and the certificate of a site. Learn what expired, untrusted, and name mismatch errors mean.",
    },
    keywords: {
        fa: ["بررسی گواهی ssl", "تست tls", "گواهی ssl منقضی", "خطای گواهی"],
        en: [
            "ssl certificate check",
            "tls handshake test",
            "certificate expired",
            "hostname mismatch",
            "check tls",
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
                fa: "دامنه را بنویسید. اگر درگاه ۴۴۳ نیست، آن را هم بنویسید.",
                en: "Type the domain. Add the port if it is not 443.",
            },
            {
                fa: "فرمان را کپی و در ترمینال اجرا کنید.",
                en: "Copy the command. Run it in your terminal.",
            },
            {
                fa: "کد خطا را در بخش «خروجی را چگونه بخوانیم» پیدا کنید.",
                en: "Look up the error code in the section below.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "اگر گواهی را پیش خودم دارم چه؟",
                    en: "What if I already have the certificate?",
                },
                answer: {
                    fa: "ابزار «رمزگشای گواهی SSL و CSR» در همین سایت، گواهی چسبانده‌شده را می‌خواند. nw گواهی را از خود سرور می‌گیرد.",
                    en: "The SSL Certificate and CSR Decoder on this site reads a certificate you paste. nw gets the certificate from the server.",
                },
            },
            {
                question: {
                    fa: "برای «بررسی کل اتصال» چه کنم؟",
                    en: "How do I check the whole connection?",
                },
                answer: {
                    fa: "از nw diagnose استفاده کنید. DNS، TCP، TLS و HTTP را به ترتیب می‌آزماید.",
                    en: "Use nw diagnose. It tests DNS, TCP, TLS, and HTTP one after another.",
                },
            },
        ],
    },
    externalLink: {
        href: "https://nwrk.ir",
        label: "nwrk.ir",
        icon: "terminal",
        title: { fa: "گواهی TLS را با nw بررسی کنید", en: "Check TLS certificates with nw" },
        text: {
            fa: "nw اتصال TLS و گواهی SSL یک سایت را از دستگاه خودتان تست می‌کند. nw ابزار خط فرمانی از سازنده HandyWeb است.",
            en: "nw tests the TLS connection and the SSL certificate of a site from your own device. nw is a command-line tool by the creator of HandyWeb.",
        },
        action: { fa: "نصب nw", en: "Install nw" },
    },
    example: "example.com",
};

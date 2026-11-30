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
        fa: "فرمان nw را برای بررسی دست‌دهی TLS و گواهی SSL یک سایت بسازید. بخوانید گواهی منقضی، نامعتبر و ناهمخوانی نام دامنه یعنی چه.",
        en: "Build the nw command to test the TLS handshake and certificate of a site. See what expired, untrusted, and hostname mismatch errors mean.",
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
                en: "Enter the domain. Add the port if it is not 443.",
            },
            {
                fa: "فرمان را کپی و در ترمینال اجرا کنید.",
                en: "Copy the command and run it in your terminal.",
            },
            {
                fa: "کد خطا را در بخش «خروجی را چگونه بخوانیم» پیدا کنید.",
                en: "Find the error code in the section on how to read the result.",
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
                    en: "The SSL Certificate and CSR Decoder on this site reads a pasted certificate. nw gets the certificate from the server itself.",
                },
            },
            {
                question: {
                    fa: "برای «بررسی کل اتصال» چه کنم؟",
                    en: "How do I check the whole connection?",
                },
                answer: {
                    fa: "از nw diagnose استفاده کنید. DNS، TCP، TLS و HTTP را به ترتیب می‌آزماید.",
                    en: "Use nw diagnose. It tests DNS, TCP, TLS, and HTTP in order.",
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

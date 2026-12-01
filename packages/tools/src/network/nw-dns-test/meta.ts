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
    title: { fa: "تست DNS با nw", en: "DNS Lookup with nw" },
    seoTitle: {
        fa: "تست DNS با nw: فرمان و خواندن نتیجه",
        en: "DNS Lookup with nw: Command and How to Read It",
    },
    description: {
        fa: "فرمان nw را بسازید تا یک دامنه را از چند سرور DNS بپرسد. با UDP، TCP، DoT و DoH کار می‌کند. معنی خطاهای NXDOMAIN و timeout را یاد بگیرید.",
        en: "Build the nw command that asks DNS servers about a domain. Works with UDP, TCP, DoT, and DoH. Learn what NXDOMAIN and timeout errors mean.",
    },
    keywords: {
        fa: ["تست dns", "چک کردن dns", "مقایسه سرور dns", "dns lookup", "dot و doh", "nxdomain"],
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
            { fa: "دامنه را بنویسید.", en: "Type the domain." },
            {
                fa: "اگر می‌خواهید سرورهای DNS را مقایسه کنید، هر کدام را در یک خط بنویسید.",
                en: "To compare DNS servers, add each one on its own line.",
            },
            {
                fa: "فرمان را کپی و در ترمینال اجرا کنید.",
                en: "Copy the command. Run it in your terminal.",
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
                    en: "If the answers differ, or one server does not answer, the problem is that server, not the domain.",
                },
            },
            {
                question: { fa: "DoT و DoH چیستند؟", en: "What are DoT and DoH?" },
                answer: {
                    fa: "DoT (با tls://) و DoH (با https://) پرسش DNS را رمزگذاری می‌کنند. nw هر دو را پشتیبانی می‌کند.",
                    en: "DoT (tls://) and DoH (https://) lock the DNS question so others cannot read it. nw supports both.",
                },
            },
        ],
    },
    externalLink: {
        href: "https://nwrk.ir",
        label: "nwrk.ir",
        icon: "terminal",
        title: {
            fa: "DNS را در ترمینال با nw تست کنید",
            en: "Query DNS from your terminal with nw",
        },
        text: {
            fa: "چند سرور DNS را با UDP، TCP، DoT یا DoH بپرسید و جواب‌ها را یک‌جا بخوانید. nw ابزار خط فرمانی از سازنده HandyWeb است.",
            en: "Ask several DNS servers over UDP, TCP, DoT, or DoH, and read the answers in one place. nw is a command-line tool by the creator of HandyWeb.",
        },
        action: { fa: "نصب nw", en: "Install nw" },
    },
    example: "example.com",
};

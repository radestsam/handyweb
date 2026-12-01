import type { ToolDefinition } from "@handyweb/core";

/** A guide page for `nw trace`. It builds the command and sends nothing. */
export const nwPathTraceMeta: ToolDefinition = {
    id: "nw-path-trace",
    slug: "nw-path-trace",
    aliases: [],
    category: "network",
    alsoIn: ["developer"],
    related: ["nw-diagnose", "ip-calculator", "nw-command-builder"],
    tags: ["nw", "nwrk", "network"],
    title: { fa: "ردیابی مسیر (Traceroute) با nw", en: "Traceroute with nw" },
    seoTitle: {
        fa: "ردیابی مسیر (Traceroute) با nw: فرمان",
        en: "Traceroute with nw: Command and How to Read It",
    },
    description: {
        fa: "فرمان nw path trace را برای traceroute، ping و نکته‌های MTU بسازید. یاد بگیرید چرا گاهی یک روتر جواب نمی‌دهد و کی به sudo نیاز دارید.",
        en: "Build the nw path trace command for traceroute, ping, and MTU hints. Learn why a router sometimes shows a star, and when you need sudo.",
    },
    keywords: {
        fa: ["traceroute", "ردیابی مسیر شبکه", "ping", "mtu", "تریس‌روت"],
        en: ["traceroute command", "trace network path", "ping and mtu", "path trace"],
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
            { fa: "نام دامنه یا نشانی IP را بنویسید.", en: "Type a domain or an IP address." },
            {
                fa: "روش را برگزینید. ICMP روترها را نشان می‌دهد و به sudo نیاز دارد.",
                en: "Pick a method. ICMP lists the routers and needs sudo.",
            },
            { fa: "فرمان را کپی و اجرا کنید.", en: "Copy the command and run it." },
        ],
        faq: [
            {
                question: {
                    fa: "چرا بعضی گام‌ها ستاره دارند؟",
                    en: "Why do some hops show a star?",
                },
                answer: {
                    fa: "بسیاری از روترها به ICMP پاسخ نمی‌دهند. نبودن پاسخ ثابت نمی‌کند که آن روتر یا مسیر خراب است.",
                    en: "Many routers do not answer ICMP. No answer does not mean the router is broken.",
                },
            },
            {
                question: { fa: "روی ویندوز کار می‌کند؟", en: "Does it work on Windows?" },
                answer: {
                    fa: "نه. path trace روی ویندوز پشتیبانی نمی‌شود.",
                    en: "No. path trace is not supported on Windows.",
                },
            },
        ],
    },
    externalLink: {
        href: "https://nwrk.ir",
        label: "nwrk.ir",
        icon: "terminal",
        title: { fa: "مسیر شبکه را با nw ردیابی کنید", en: "Trace the network path with nw" },
        text: {
            fa: "nw path trace ردیابی مسیر، ping و بررسی MTU را در ترمینال اجرا می‌کند. nw ابزار خط فرمانی از سازنده HandyWeb است.",
            en: "nw path trace runs traceroute, ping, and MTU checks from your terminal. nw is a command-line tool by the creator of HandyWeb.",
        },
        action: { fa: "نصب nw", en: "Install nw" },
    },
    example: "example.com",
};

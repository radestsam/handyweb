import type { ToolDefinition } from "@handyweb/core";

export const csvXmlMeta: ToolDefinition = {
    id: "csv-xml",
    slug: "csv-xml",
    aliases: ["xml-to-csv", "csv-to-xml", "xml-csv-converter"],
    category: "developer",
    alsoIn: [],
    related: ["json-csv", "xml-formatter"],
    tags: ["csv", "xml", "convert", "table"],
    title: { fa: "تبدیل XML به CSV", en: "XML to CSV Converter" },
    seoTitle: {
        fa: "تبدیل XML به CSV و CSV به XML آنلاین",
        en: "XML to CSV Converter (and CSV to XML)",
    },
    description: {
        fa: "فایل XML را به جدول CSV برای اکسل تبدیل کنید یا CSV را به XML. هر عنصر تکراری یک سطر می‌شود و اگر داده‌ای در تبدیل از دست برود، به شما گفته می‌شود.",
        en: "Turn an XML file into a CSV table for Excel, or CSV into XML. Each repeated element becomes a row, and you are told if any data gets lost.",
    },
    keywords: {
        fa: ["تبدیل xml به csv", "تبدیل xml به اکسل", "تبدیل csv به xml"],
        en: [
            "xml to csv",
            "xml to csv converter",
            "xml to excel",
            "csv to xml",
            "convert xml to csv online",
        ],
    },
    presets: [
        {
            id: "csv-to-xml",
            title: { fa: "تبدیل CSV به XML", en: "CSV to XML Converter" },
            keywords: { fa: ["csv به xml"], en: ["csv to xml"] },
            options: { direction: "csv-to-xml" },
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
    limits: { maxInputBytes: 5_000_000 },
    limitations: {
        fa: "تنها جدول‌های تخت. XML تودرتوتر از سطر و ستون ساختار خود را در CSV از دست می‌دهد و ابزار این را هشدار می‌دهد. فضای نام‌ها و توضیح‌ها نمی‌مانند.",
        en: "Flat tables only. XML that is deeper than rows and columns loses its structure in CSV, and the tool warns about it. Namespaces and comments do not survive.",
    },
    guide: {
        steps: [
            { fa: "سو را برگزینید.", en: "Choose the direction." },
            { fa: "XML یا CSV را بچسبانید.", en: "Paste the XML or the CSV." },
            {
                fa: "خروجی و هشدارها را بخوانید و کپی کنید.",
                en: "Read the output and any warning, and copy the output.",
            },
        ],
        faq: [
            {
                question: { fa: "چرا بخشی از XML گم شد؟", en: "Why is part of my XML missing?" },
                answer: {
                    fa: "CSV تنها سطر و ستون دارد. عنصرهای تودرتو به متن خود کاهش می‌یابند، و عنصرهایی که نام سطر را ندارند خوانده نمی‌شوند.",
                    en: "CSV has rows and columns only. Nested elements are reduced to their text, and elements without the row name are not read.",
                },
            },
        ],
    },
    example:
        '<users><user id="1"><name>Sara</name><city>Tehran</city></user><user id="2"><name>Ali</name><city>Shiraz</city></user></users>',
};

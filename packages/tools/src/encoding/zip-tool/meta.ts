import type { ToolDefinition } from "@handyweb/core";

export const zipToolMeta: ToolDefinition = {
    id: "zip-tool",
    slug: "zip-tool",
    aliases: ["zip-extractor", "unzip", "zip-creator", "open-zip", "create-zip"],
    category: "encoding",
    alsoIn: [],
    related: ["gzip", "file-signature"],
    tags: ["zip", "archive", "unzip", "compress"],
    title: { fa: "باز کردن و ساخت ZIP", en: "ZIP Extractor and Creator" },
    seoTitle: {
        fa: "باز کردن و ساخت ZIP آنلاین، بی‌بارگذاری",
        en: "ZIP Extractor and Creator: Unzip Files Online",
    },
    description: {
        fa: "فایل ZIP را در مرورگر باز کنید و هر فایل را جدا دانلود کنید، یا چند فایل را در یک ZIP بگذارید. فایل‌ها هرگز آپلود نمی‌شوند و نام‌های فارسی هم درست می‌مانند.",
        en: "Open a ZIP file in your browser and download each file, or put several files into one ZIP. Your files are never uploaded.",
    },
    keywords: {
        fa: [
            "باز کردن فایل zip آنلاین",
            "استخراج zip",
            "ساخت فایل zip",
            "فشرده سازی فایل آنلاین",
            "unzip آنلاین",
        ],
        en: [
            "unzip online",
            "zip extractor",
            "open zip file online",
            "create zip file online",
            "extract zip in browser",
        ],
    },
    presets: [
        {
            id: "create",
            title: { fa: "ساخت فایل ZIP", en: "ZIP Creator" },
            keywords: { fa: ["ساخت zip"], en: ["create zip file"] },
            options: { mode: "create" },
        },
    ],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["file"],
    outputKinds: ["file"],
    limits: { maxFileBytes: 500_000_000 },
    limitations: {
        fa: "روش‌های Store و Deflate پشتیبانی می‌شوند. ZIP رمزدار، ZIP64 و روش‌هایی مانند BZIP2 یا LZMA باز نمی‌شوند. حجم باز شده تا ۱ گیگابایت و تا ۱۰٬۰۰۰ فایل.",
        en: "The Store and Deflate methods work. Encrypted ZIPs, ZIP64, and methods such as BZIP2 or LZMA do not. Up to 1 GB of contents and 10,000 entries.",
    },
    guide: {
        steps: [
            { fa: "باز کردن یا ساخت را برگزینید.", en: "Choose to open or to make a ZIP." },
            {
                fa: "فایل ZIP یا فایل‌های خود را برگزینید.",
                en: "Choose the ZIP file, or your files.",
            },
            {
                fa: "هر فایل یا ZIP تازه را دانلود کنید.",
                en: "Download each file, or the new ZIP.",
            },
        ],
        faq: [
            {
                question: { fa: "فایل‌های من بارگذاری می‌شوند؟", en: "Are my files uploaded?" },
                answer: {
                    fa: "نه. ZIP با ابزارهای خود مرورگر (CompressionStream) در دستگاه شما باز و ساخته می‌شود.",
                    en: "No. The ZIP is opened and made on your device with the browser's own compression streams.",
                },
            },
            {
                question: { fa: "بمب ZIP چیست؟", en: "What is a ZIP bomb?" },
                answer: {
                    fa: "فایل کوچکی که پس از باز شدن چندین گیگابایت می‌شود. ابزار پیش از باز کردن، اندازه‌ها و نسبت فشرده‌سازی را می‌سنجد و هنگام باز کردن هم رشد هر فایل را محدود می‌کند.",
                    en: "A small file that grows to many gigabytes when it opens. The tool checks the sizes and the compression ratio before it opens anything, and it limits the growth of each entry while it opens it.",
                },
            },
        ],
    },
};

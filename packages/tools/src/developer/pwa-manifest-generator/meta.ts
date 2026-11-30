import type { ToolDefinition } from "@handyweb/core";

export const pwaManifestGeneratorMeta: ToolDefinition = {
    id: "pwa-manifest-generator",
    slug: "pwa-manifest-generator",
    aliases: ["web-app-manifest-generator", "manifest-json-generator", "webmanifest-generator"],
    category: "developer",
    alsoIn: [],
    related: ["favicon-generator"],
    tags: ["pwa", "manifest", "web-app"],
    title: { fa: "ساخت مانیفست PWA", en: "PWA Manifest Generator" },
    seoTitle: {
        fa: "ساخت مانیفست PWA (manifest.webmanifest)",
        en: "PWA Manifest Generator (manifest.webmanifest)",
    },
    description: {
        fa: "یک Web App Manifest با نام، رنگ‌ها، جهت راست‌به‌چپ و آیکون‌ها بسازید و برچسب‌های HTML آن را بگیرید. فیلدهای لازم برای نصب بررسی می‌شوند.",
        en: "Make a Web App Manifest with names, colors, right-to-left direction, and icons, and get its HTML tags. The fields that installation needs are checked.",
    },
    keywords: {
        fa: ["مانیفست pwa", "manifest.json", "وب اپ"],
        en: [
            "pwa manifest generator",
            "web app manifest",
            "manifest.json generator",
            "webmanifest",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["structured"],
    outputKinds: ["text", "file"],
    limitations: {
        fa: "اندازه هر آیکون از نام فایل خوانده می‌شود (مانند icon-192.png)؛ ابزار فایل‌ها را باز نمی‌کند. آیکون‌ها را با «ساخت فاوآیکون» بسازید.",
        en: "Each icon size is read from its file name (as in icon-192.png); the tool does not open the files. Make the icons with the Favicon Generator.",
    },
    guide: {
        steps: [
            {
                fa: "نام، رنگ‌ها و نشانی‌ها را بنویسید.",
                en: "Type the names, the colors, and the URLs.",
            },
            { fa: "مسیر آیکون‌ها را بنویسید.", en: "Type the paths of the icons." },
            {
                fa: "manifest.webmanifest را دانلود کنید و برچسب‌های HTML را در <head> بگذارید.",
                en: "Download manifest.webmanifest, and put the HTML tags in <head>.",
            },
        ],
        faq: [
            {
                question: { fa: "maskable چیست؟", en: "What is a maskable icon?" },
                answer: {
                    fa: "آیکونی با حاشیه امن که اندروید می‌تواند آن را در شکل‌های گرد یا گوشه‌دار ببُرد. بخش مهم تصویر باید در ۸۰٪ میانی باشد.",
                    en: "An icon with a safe margin, which Android can cut into round or rounded shapes. The important part of the image must be in the middle 80%.",
                },
            },
        ],
    },
    example: "HandyWeb",
};

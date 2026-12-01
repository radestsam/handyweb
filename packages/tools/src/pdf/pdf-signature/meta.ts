import type { ToolDefinition } from "@handyweb/core";

export const pdfSignatureMeta: ToolDefinition = {
    id: "pdf-signature",
    slug: "pdf-signature",
    aliases: ["sign-pdf", "add-signature-to-pdf", "pdf-sign", "pdf-image-signature"],
    category: "pdf",
    alsoIn: [],
    related: ["pdf-metadata", "pdf-pages", "pdf-watermark"],
    tags: ["pdf", "signature", "sign"],
    title: { fa: "گذاشتن امضا روی PDF", en: "PDF Signature" },
    seoTitle: {
        fa: "گذاشتن امضا روی PDF: بکشید یا تصویر بدهید",
        en: "PDF Signature: Draw or Upload Your Signature",
    },
    description: {
        fa: "امضای خود را بکشید یا تصویر آن را بدهید و روی PDF بگذارید. این تصویر امضا است، نه امضای دیجیتال، و فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Draw your signature or upload a picture of it, and place it on a PDF. This is a signature picture, not a digital signature, and the file never leaves your device.",
    },
    keywords: {
        fa: [
            "امضا روی pdf",
            "گذاشتن امضا در pdf",
            "امضای دستی pdf",
            "امضا کردن pdf آنلاین",
            "افزودن تصویر امضا به pdf",
        ],
        en: [
            "sign pdf",
            "add signature to pdf",
            "draw signature on pdf",
            "pdf signature offline",
            "insert signature image in pdf",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["file"],
    outputKinds: ["file"],
    limits: { maxFileBytes: 100_000_000 },
    limitations: {
        fa: "PDF تا ۱۰۰ مگابایت و تصویر امضا تا ۵ مگابایت (PNG یا JPEG). PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. این یک تصویر روی برگه است و امضای دیجیتال رمزنگاری‌شده نیست: چیزی ثابت نمی‌کند که چه کسی آن را گذاشته و با یک ویرایشگر PDF برداشته می‌شود. امضای دیجیتال موجود در فایل پس از این کار دیگر معتبر نیست. کشیدن به ماوس یا صفحهٔ لمسی نیاز دارد.",
        en: "PDFs up to 100 MB and a signature picture up to 5 MB (PNG or JPEG). Password-protected PDFs are not accepted. This is a picture on the page, not a cryptographic digital signature: it does not prove who placed it, and a PDF editor can remove it. A digital signature that the file already has is no longer valid after this. Drawing needs a mouse or a touch screen.",
    },
    guide: {
        steps: [
            { fa: "یک فایل PDF برگزینید یا رها کنید.", en: "Choose or drop a PDF file." },
            {
                fa: "امضا را بکشید، یا تصویر آن را بارگذاری کنید.",
                en: "Draw the signature, or upload a picture of it.",
            },
            {
                fa: "جای امضا و اندازهٔ آن را تعیین کنید، برگه‌ها را برگزینید و فایل را بسازید.",
                en: "Place it, set the size, choose the pages, and make the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "آیا این امضا از نظر قانونی معتبر است؟",
                    en: "Is this signature legally valid?",
                },
                answer: {
                    fa: "این ابزار فقط تصویر امضا را روی برگه می‌گذارد و دربارهٔ اعتبار قانونی ادعایی ندارد. اگر کار شما امضای دیجیتال می‌خواهد، از ابزار یا خدمت دارای گواهی استفاده کنید.",
                    en: "The tool only places a picture of a signature on the page. It makes no claim about legal validity. If your case needs a digital signature, use a certified tool or service.",
                },
            },
        ],
    },
};

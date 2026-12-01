import type { ToolDefinition } from "@handyweb/core";

export const pdfPageNumbersMeta: ToolDefinition = {
    id: "pdf-page-numbers",
    slug: "pdf-page-numbers",
    aliases: ["add-page-numbers-to-pdf", "number-pdf-pages", "pdf-numbering"],
    category: "pdf",
    alsoIn: [],
    related: ["pdf-pages", "pdf-watermark", "pdf-merge"],
    tags: ["pdf", "page-numbers", "numbering"],
    title: { fa: "شماره‌گذاری صفحه‌های PDF", en: "PDF Page Numbers" },
    seoTitle: {
        fa: "شماره‌گذاری صفحه‌های PDF با ارقام فارسی",
        en: "PDF Page Numbers: Add Numbers to Every Page",
    },
    description: {
        fa: "افزودن شماره صفحه به PDF: جای شماره، قالب، عدد آغاز و برگهٔ نخست را برگزینید و ارقام فارسی یا انگلیسی بگذارید.",
        en: "Add page numbers to a PDF. Choose the position, the format, the start number, and the first page, with Persian or Latin digits.",
    },
    keywords: {
        fa: [
            "شماره صفحه pdf",
            "افزودن شماره صفحه به pdf",
            "شماره‌گذاری pdf",
            "شماره صفحه فارسی pdf",
            "صفحه‌بندی pdf",
        ],
        en: [
            "add page numbers to pdf",
            "number pdf pages",
            "pdf page numbering",
            "pdf page numbers offline",
            "persian page numbers pdf",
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
        fa: "PDF تا ۱۰۰ مگابایت. PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. شماره‌ها روی محتوای برگه نوشته می‌شوند و جای خالی برای آن‌ها باز نمی‌شود. ارقام فارسی به شکل تصویر گذاشته می‌شوند، پس در جستجوی PDF پیدا نمی‌شوند. امضای دیجیتال پس از افزودن شماره دیگر معتبر نیست.",
        en: "PDFs up to 100 MB. Password-protected PDFs are not accepted. The numbers are written on top of the page, and no space is made for them. Persian digits are placed as pictures, so a PDF search does not find them. A digital signature is no longer valid after the numbers are added.",
    },
    guide: {
        steps: [
            { fa: "یک فایل PDF برگزینید یا رها کنید.", en: "Choose or drop a PDF file." },
            {
                fa: "جای شماره، قالب، رقم‌ها، عدد آغاز و برگهٔ نخست را برگزینید.",
                en: "Choose the position, format, digits, start number, and first page.",
            },
            {
                fa: "«افزودن شماره» را بزنید و فایل را دانلود کنید.",
                en: "Select Add numbers, then download the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چطور برگهٔ عنوان را بی‌شماره بگذارم؟",
                    en: "How do I leave the title page without a number?",
                },
                answer: {
                    fa: "«برگهٔ نخست برای شماره» را روی ۲ بگذارید. برگهٔ ۱ بی‌شماره می‌ماند. اگر می‌خواهید برگهٔ ۲ شمارهٔ ۱ بگیرد، «عدد آغاز» را ۱ بگذارید.",
                    en: "Set the first page to number to 2. Page 1 stays clean. To make page 2 show the number 1, keep the start number at 1.",
                },
            },
            {
                question: {
                    fa: "آیا ارقام فارسی درست نشان داده می‌شوند؟",
                    en: "Do Persian digits show correctly?",
                },
                answer: {
                    fa: "بله. مرورگر ارقام و واژه‌ها را با فونت فارسی سایت می‌کشد.",
                    en: "Yes. The browser draws the digits and words with the Persian font of the site.",
                },
            },
        ],
    },
};

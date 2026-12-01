import type { ToolDefinition } from "@handyweb/core";

export const pdfCompareMeta: ToolDefinition = {
    id: "pdf-compare",
    slug: "pdf-compare",
    aliases: ["compare-pdf", "pdf-diff", "pdf-difference"],
    category: "pdf",
    alsoIn: [],
    related: ["pdf-text", "pdf-metadata", "pdf-pages"],
    tags: ["pdf", "compare", "diff"],
    title: { fa: "مقایسهٔ دو PDF", en: "PDF Compare" },
    seoTitle: {
        fa: "مقایسهٔ دو PDF: تفاوت متن و تصویر برگه‌ها",
        en: "PDF Compare: Find Text and Visual Differences",
    },
    description: {
        fa: "دو PDF را مقایسه کنید: برگه‌های تغییرکرده، متن حذف‌شده و افزوده‌شده و تفاوت تصویری هر برگه را ببینید. فایل‌ها از دستگاه شما بیرون نمی‌روند.",
        en: "Compare two PDFs: see the changed pages, the removed and added text, and the visual difference of each page. The files never leave your device.",
    },
    keywords: {
        fa: [
            "مقایسه دو pdf",
            "تفاوت دو فایل pdf",
            "پیدا کردن تغییرات pdf",
            "مقایسه متن pdf",
            "pdf compare فارسی",
        ],
        en: [
            "compare two pdfs",
            "pdf diff",
            "find differences between pdf files",
            "compare pdf text",
            "pdf compare offline",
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
    outputKinds: ["text", "image"],
    limits: { maxFileBytes: 100_000_000 },
    limitations: {
        fa: "هر PDF تا ۱۰۰ مگابایت و ۲۰۰ برگه. PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. مقایسهٔ متن به متن قابل‌خواندن نیاز دارد و برگهٔ اسکن‌شده را نمی‌بیند. جابه‌جا شدن برگه‌ها یا افزودن یک برگه در میانهٔ فایل، برگه‌های بعدی را تغییرکرده نشان می‌دهد، چون برگه‌ها به ترتیب مقایسه می‌شوند. در مقایسهٔ تصویری هر دو برگه با عرض یکسان کشیده می‌شوند.",
        en: "Each PDF up to 100 MB and 200 pages. Password-protected PDFs are not accepted. The text check needs readable text and does not see scanned pages. Pages are compared in order, so a page moved or added in the middle shows the later pages as changed. In the picture check, both pages are drawn at the same width.",
    },
    guide: {
        steps: [
            {
                fa: "فایل نخست (اصلی) و فایل دوم (تازه) را برگزینید.",
                en: "Choose the first file (original) and the second file (new).",
            },
            { fa: "«مقایسه» را بزنید.", en: "Select Compare." },
            {
                fa: "یک برگه را باز کنید تا متن حذف‌شده و افزوده‌شده را ببینید. برای تفاوت تصویری، دکمهٔ آن را بزنید.",
                en: "Open a page to see the removed and added text. Select the picture button to see the visual difference.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا همهٔ برگه‌های پس از یک برگهٔ تازه تغییرکرده‌اند؟",
                    en: "Why do all pages after a new page show as changed?",
                },
                answer: {
                    fa: "برگه‌ها به ترتیب مقایسه می‌شوند. اگر برگه‌ای در میانه اضافه شود، برگهٔ ۵ فایل نخست با برگهٔ ۵ فایل دوم (که اکنون چیز دیگری است) مقایسه می‌شود.",
                    en: "Pages are compared in order. If a page is added in the middle, page 5 of the first file is compared with page 5 of the second file, which is now a different page.",
                },
            },
        ],
    },
};

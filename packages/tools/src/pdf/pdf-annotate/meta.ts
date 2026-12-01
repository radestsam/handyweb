import type { ToolDefinition } from "@handyweb/core";

export const pdfAnnotateMeta: ToolDefinition = {
    id: "pdf-annotate",
    slug: "pdf-annotate",
    aliases: ["annotate-pdf", "highlight-pdf", "pdf-markup", "draw-on-pdf"],
    category: "pdf",
    alsoIn: [],
    related: ["pdf-metadata", "pdf-merge", "pdf-pages"],
    tags: ["pdf", "annotate", "highlight", "markup"],
    title: { fa: "نشانه‌گذاری روی PDF", en: "PDF Annotator" },
    seoTitle: {
        fa: "نشانه‌گذاری روی PDF: هایلایت و یادداشت",
        en: "PDF Annotator: Highlight, Draw, and Add Notes",
    },
    description: {
        fa: "روی PDF هایلایت کنید، زیرخط بکشید، با قلم بنویسید و یادداشت فارسی یا انگلیسی بگذارید. فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Highlight, underline, draw with a pen, and add Persian or English notes on a PDF. The file never leaves your device.",
    },
    keywords: {
        fa: [
            "هایلایت pdf",
            "نشانه‌گذاری روی pdf",
            "نوشتن روی pdf",
            "زیرخط کشیدن در pdf",
            "یادداشت روی pdf",
        ],
        en: [
            "highlight pdf",
            "annotate pdf",
            "draw on pdf",
            "add note to pdf",
            "pdf markup offline",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["file", "text"],
    outputKinds: ["file"],
    limits: { maxFileBytes: 100_000_000 },
    limitations: {
        fa: "PDF تا ۱۰۰ مگابایت و تا ۵۰۰ نشانه. PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. نشانه‌ها روی محتوای برگه نوشته می‌شوند، پس نمایشگر PDF آن‌ها را یادداشت قابل ویرایش نمی‌بیند. یادداشت‌ها تصویر متن‌اند و در جستجوی PDF پیدا نمی‌شوند. کشیدن به ماوس یا صفحهٔ لمسی نیاز دارد. امضای دیجیتال پس از افزودن نشانه دیگر معتبر نیست.",
        en: "PDFs up to 100 MB and up to 500 marks. Password-protected PDFs are not accepted. The marks are written into the page content, so a PDF viewer does not treat them as editable comments. Notes are pictures of the text, so a PDF search does not find them. Drawing needs a mouse or a touch screen. A digital signature is no longer valid after marks are added.",
    },
    guide: {
        steps: [
            { fa: "یک فایل PDF برگزینید یا رها کنید.", en: "Choose or drop a PDF file." },
            {
                fa: "ابزار و رنگ را برگزینید و روی برگه بکشید یا بزنید.",
                en: "Choose a tool and a color, then drag or select on the page.",
            },
            {
                fa: "«ساخت PDF» را بزنید و فایل را دانلود کنید.",
                en: "Select Make PDF, then download the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "آیا یادداشت فارسی درست نشان داده می‌شود؟",
                    en: "Does a Persian note show correctly?",
                },
                answer: {
                    fa: "بله. مرورگر متن را با فونت فارسی سایت می‌کشد و حروف درست به هم می‌چسبند.",
                    en: "Yes. The browser draws the text with the Persian font of the site, so the letters join correctly.",
                },
            },
            {
                question: {
                    fa: "آیا می‌توانم نشانه‌ای را پس از ساخت فایل پاک کنم؟",
                    en: "Can I remove a mark after I make the file?",
                },
                answer: {
                    fa: "نه. پیش از ساخت فایل می‌توانید آخرین نشانه یا همهٔ نشانه‌های یک برگه را پاک کنید. فایل اصلی تغییر نمی‌کند.",
                    en: "No. Before you make the file, you can undo the last mark or clear a page. Your original file is not changed.",
                },
            },
        ],
    },
};

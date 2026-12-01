import type { ToolDefinition } from "@handyweb/core";

export const pdfRedactMeta: ToolDefinition = {
    id: "pdf-redact",
    slug: "pdf-redact",
    aliases: ["redact-pdf", "pdf-redactor", "black-out-pdf", "pdf-censor"],
    category: "pdf",
    alsoIn: [],
    related: ["pdf-metadata", "pdf-pages", "pdf-watermark"],
    tags: ["pdf", "redact", "privacy", "censor"],
    title: { fa: "حذف بخش‌های حساس PDF", en: "PDF Redactor" },
    seoTitle: {
        fa: "حذف بخش‌های حساس PDF: سیاه کردن واقعی",
        en: "PDF Redactor: Remove Text for Real",
    },
    description: {
        fa: "بخش‌های حساس PDF را نشانه بگذارید و برای همیشه حذف کنید. متن، تصویر و فراداده زیر کادر در فایل نمی‌ماند و فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Mark the sensitive areas of a PDF and remove them for good. The text, images, and metadata under a box do not stay in the file, and the file never leaves your device.",
    },
    keywords: {
        fa: [
            "حذف متن از pdf",
            "سیاه کردن بخشی از pdf",
            "redact pdf فارسی",
            "پنهان کردن اطلاعات در pdf",
            "حذف اطلاعات شخصی از pdf",
        ],
        en: [
            "redact pdf",
            "black out text in pdf",
            "remove sensitive information from pdf",
            "pdf redaction offline",
            "permanently remove text from pdf",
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
        fa: "PDF تا ۱۰۰ مگابایت و تا ۵۰۰ کادر. PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. هر برگه‌ای که کادر دارد با کیفیت ۱۵۰ نقطه در اینچ به تصویر تبدیل می‌شود: متن آن دیگر جستجوپذیر نیست و حجم فایل می‌تواند بیشتر شود. فراداده، نشانک‌ها، فرم و ساختار برچسب‌ها از کل فایل پاک می‌شوند. این ابزار خودش چیزی پیدا نمی‌کند و شما ناحیه‌ها را نشانه می‌گذارید. متنی که در برگهٔ بدون کادر تکرار شده باقی می‌ماند. امضای دیجیتال پس از حذف دیگر معتبر نیست. کشیدن به ماوس یا صفحهٔ لمسی نیاز دارد. پیش از ارسال، فایل خروجی را بررسی کنید.",
        en: "PDFs up to 100 MB and up to 500 boxes. Password-protected PDFs are not accepted. Each page with a box becomes a picture at 150 dpi: its text is no longer searchable, and the file can get larger. The metadata, bookmarks, form, and tag structure of the whole file are removed. The tool finds nothing by itself: you mark the areas. Text that repeats on a page without a box stays. A digital signature is no longer valid after the removal. Drawing needs a mouse or a touch screen. Check the output file before you share it.",
    },
    guide: {
        steps: [
            { fa: "یک فایل PDF برگزینید یا رها کنید.", en: "Choose or drop a PDF file." },
            {
                fa: "روی هر ناحیهٔ حساس بکشید تا کادر سیاه بگذارید.",
                en: "Drag over each sensitive area to put a black box on it.",
            },
            {
                fa: "«حذف ناحیه‌ها و ساخت PDF» را بزنید، فایل را باز کنید و بررسی کنید، سپس دانلود کنید.",
                en: "Select Remove areas and make PDF, check the file, then download it.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "فرق این با کشیدن یک مستطیل سیاه روی متن چیست؟",
                    en: "How is this different from drawing a black rectangle over the text?",
                },
                answer: {
                    fa: "مستطیل روی متن فقط آن را می‌پوشاند و متن در فایل می‌ماند. با کپی یا یک ویرایشگر PDF می‌شود آن را خواند. این ابزار برگه را به تصویر تبدیل می‌کند و برگهٔ اصلی را از فایل پاک می‌کند.",
                    en: "A rectangle on top only covers the text, and the text stays in the file. Copy and paste or a PDF editor can read it. This tool turns the page into a picture and deletes the original page from the file.",
                },
            },
            {
                question: {
                    fa: "چرا متن برگه‌های بدون کادر مانده است؟",
                    en: "Why does the text on pages without a box stay?",
                },
                answer: {
                    fa: "فقط برگه‌هایی که کادر دارند به تصویر تبدیل می‌شوند. اگر می‌خواهید همه‌چیز تصویر شود، روی هر برگه یک کادر کوچک بگذارید.",
                    en: "Only pages with a box become pictures. To turn every page into a picture, put one small box on each page.",
                },
            },
        ],
    },
};

import type { ToolDefinition } from "@handyweb/core";

export const textToPdfMeta: ToolDefinition = {
    id: "text-to-pdf",
    slug: "text-to-pdf",
    aliases: ["txt-to-pdf", "convert-text-to-pdf", "persian-text-to-pdf"],
    category: "pdf",
    alsoIn: [],
    related: ["images-to-pdf", "pdf-merge", "pdf-text"],
    tags: ["pdf", "text", "convert"],
    title: { fa: "تبدیل متن به PDF", en: "Text to PDF" },
    seoTitle: {
        fa: "تبدیل متن به PDF با فونت و حروف فارسی درست",
        en: "Text to PDF: Convert Plain Text, Persian Included",
    },
    description: {
        fa: "متن یا فایل TXT را به PDF تبدیل کنید. متن فارسی و انگلیسی درست چیده می‌شود، با اندازهٔ برگه و قلم دلخواه. فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Convert text or a TXT file to a PDF. Persian and English text is laid out correctly, with the page size and font size you choose. The text never leaves your device.",
    },
    keywords: {
        fa: [
            "تبدیل متن به pdf",
            "تبدیل txt به pdf",
            "متن فارسی به pdf",
            "ساخت pdf از متن",
            "txt to pdf فارسی",
        ],
        en: [
            "text to pdf",
            "txt to pdf",
            "convert text to pdf",
            "persian text to pdf",
            "make pdf from text offline",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["text", "file"],
    outputKinds: ["file"],
    limits: { maxInputBytes: 600_000, maxFileBytes: 2_000_000 },
    limitations: {
        fa: "متن تا ۲۰۰ هزار نویسه، فایل TXT تا ۲ مگابایت و خروجی تا ۲۰۰ برگه. متن به شکل تصویر روی برگه کشیده می‌شود، پس انتخاب‌شدنی و جستجوپذیر نیست و حجم فایل از یک PDF متنی بیشتر است. فقط متن ساده پشتیبانی می‌شود: بدون سرتیتر، پررنگ، تصویر یا جدول. جهت هر بند از اولین حرف آن تشخیص داده می‌شود.",
        en: "Text up to 200,000 characters, a TXT file up to 2 MB, and up to 200 pages in the output. The text is drawn on the page as pictures, so it cannot be selected or searched, and the file is larger than a text PDF. Only plain text is supported: no headings, bold, images, or tables. The direction of each paragraph comes from its first letter.",
    },
    guide: {
        steps: [
            {
                fa: "متن را بنویسید یا بچسبانید، یا یک فایل TXT بدهید.",
                en: "Write or paste the text, or give a TXT file.",
            },
            {
                fa: "اندازهٔ برگه و قلم را برگزینید.",
                en: "Choose the page size and the font size.",
            },
            {
                fa: "«ساخت PDF» را بزنید و فایل را دانلود کنید.",
                en: "Select Make PDF, then download the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا متن PDF را نمی‌توانم انتخاب یا جستجو کنم؟",
                    en: "Why can I not select or search the text of the PDF?",
                },
                answer: {
                    fa: "برای اینکه حروف فارسی درست به هم بچسبند، مرورگر متن را می‌کشد و تصویر آن در PDF گذاشته می‌شود.",
                    en: "So that Persian letters join correctly, the browser draws the text, and the picture of it goes into the PDF.",
                },
            },
        ],
    },
};

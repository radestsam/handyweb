import type { ToolDefinition } from "@handyweb/core";

export const keywordDensityAnalyzerMeta: ToolDefinition = {
    id: "keyword-density-analyzer",
    slug: "keyword-density-analyzer",
    aliases: ["keyword-density-checker", "word-frequency-counter", "phrase-frequency"],
    category: "text",
    alsoIn: [],
    related: ["text-counter"],
    tags: ["seo", "keywords", "density", "word-frequency", "persian"],
    title: { fa: "تحلیل تراکم کلمات کلیدی", en: "Keyword Density Analyzer" },
    seoTitle: {
        fa: "تحلیل تراکم کلمات کلیدی در متن فارسی و انگلیسی",
        en: "Keyword Density Analyzer for Any Text",
    },
    description: {
        fa: "متن را بچسبانید و تعداد و درصد تراکم کلمه‌ها و عبارت‌های دو و سه کلمه‌ای را ببینید. متن فارسی (نیم‌فاصله، ی و ک عربی) درست خوانده می‌شود.",
        en: "Paste text to see how often each word and each two or three word phrase appears, with the density in percent. Persian half-spaces and Arabic letters are handled.",
    },
    keywords: {
        fa: [
            "تراکم کلمات کلیدی",
            "چگالی کلمه کلیدی",
            "محاسبه تراکم کلمه کلیدی",
            "شمارش تکرار کلمات",
            "تکرار کلمه در متن",
        ],
        en: [
            "keyword density analyzer",
            "keyword density calculator",
            "seo keyword density",
            "keyword density checker",
            "word frequency counter",
            "phrase frequency",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["structured", "text"],
    limitations: {
        fa: "فهرست کلمات توقف کوتاه است و فقط کلمات ربطی رایج را دربرمی‌گیرد. ابزار ریشه‌یابی نمی‌کند، پس «کتاب» و «کتاب‌ها» دو کلمه حساب می‌شوند. درصد مناسب برای سئو وجود ندارد؛ از این عدد فقط برای دیدن تکرار بیش از حد استفاده کنید.",
        en: "The stop word list is short and covers common function words only. The tool does not stem words, so “book” and “books” count as two words. There is no ideal density for SEO. Use the number only to spot too much repetition.",
    },
    guide: {
        steps: [
            { fa: "متن را بچسبانید.", en: "Paste the text." },
            {
                fa: "تعداد کلمات در هر عبارت را انتخاب کنید و در صورت نیاز کلمات توقف را حذف کنید.",
                en: "Pick the number of words in a phrase, and skip stop words if you want.",
            },
            { fa: "جدول را بخوانید یا کپی کنید.", en: "Read the table, or copy it." },
        ],
        faq: [
            {
                question: {
                    fa: "درصد تراکم چگونه حساب می‌شود؟",
                    en: "How is the density calculated?",
                },
                answer: {
                    fa: "تعداد تکرار هر عبارت تقسیم بر تعداد کل عبارت‌های هم‌اندازه در متن، ضربدر ۱۰۰.",
                    en: "The count of a phrase divided by the number of all phrases of the same size in the text, times 100.",
                },
            },
            {
                question: { fa: "تراکم ایده‌آل چقدر است؟", en: "What is the ideal density?" },
                answer: {
                    fa: "عدد ثابتی وجود ندارد. موتورهای جستجو به معنا نگاه می‌کنند. اگر متن طبیعی نیست و یک کلمه زیاد تکرار شده، بازنویسی کنید.",
                    en: "There is no fixed number. Search engines read for meaning. If the text sounds forced and one word repeats too much, rewrite it.",
                },
            },
        ],
    },
    example: "ابزار آنلاین ابزار رایگان وب",
};

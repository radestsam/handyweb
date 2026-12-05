import type { ToolDefinition } from "@handyweb/core";

export const metaDescriptionPreviewMeta: ToolDefinition = {
    id: "meta-description-preview",
    slug: "meta-description-preview",
    aliases: [
        "serp-preview",
        "title-description-preview",
        "snippet-preview",
        "seo-snippet-preview",
    ],
    category: "developer",
    alsoIn: [],
    related: ["url-parser"],
    tags: ["seo", "snippet", "title", "description", "preview"],
    title: { fa: "پیش‌نمایش عنوان و توضیح در نتایج جستجو", en: "Meta Description Preview" },
    seoTitle: {
        fa: "پیش‌نمایش عنوان و توضیح در نتایج جستجو (SERP)",
        en: "Meta Description Preview for Search Results",
    },
    description: {
        fa: "عنوان، توضیح و نشانی صفحه را بنویسید و ببینید در نتیجه جستجو چگونه بریده می‌شوند. حد طول را برای دسکتاپ یا موبایل تنظیم کنید.",
        en: "Type the title, the description, and the URL of a page and see how a search result may cut them. Set the length limit for desktop or mobile.",
    },
    keywords: {
        fa: [
            "پیش‌نمایش نتیجه جستجو",
            "طول متا دیسکریپشن",
            "پیش‌نمایش گوگل",
            "پیش‌نمایش serp",
            "طول عنوان سئو",
        ],
        en: [
            "meta description preview",
            "google snippet preview",
            "serp preview",
            "title length checker",
            "meta description length",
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
    outputKinds: ["text", "structured"],
    limitations: {
        fa: "موتور جستجو متن را بر اساس عرض پیکسلی می‌برد، نه تعداد نویسه، و گاهی توضیح خودش را می‌نویسد. این پیش‌نمایش فقط برآورد است و نمایش دقیق هیچ موتور جستجویی نیست.",
        en: "A search engine cuts text by pixel width, not by character count, and sometimes writes its own snippet. This preview is an estimate. It is not the exact display of any search engine.",
    },
    guide: {
        steps: [
            {
                fa: "عنوان، توضیح و نشانی صفحه را بنویسید.",
                en: "Type the title, the description, and the URL.",
            },
            {
                fa: "دسکتاپ یا موبایل را انتخاب کنید، یا حد طول را خودتان بنویسید.",
                en: "Pick desktop or mobile, or type your own length limit.",
            },
            {
                fa: "بخش بریده‌شده را ببینید و متن را کوتاه کنید.",
                en: "Check the part that is cut off, and shorten the text.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "طول مناسب توضیح چقدر است؟",
                    en: "How long should a description be?",
                },
                answer: {
                    fa: "معمولاً حدود ۷۰ تا ۱۶۰ نویسه. مهم‌تر از طول، این است که توضیح دقیق باشد و جمله مهم در ابتدایش بیاید.",
                    en: "Usually about 70 to 160 characters. The more important point is that it is accurate, and that the key sentence comes first.",
                },
            },
            {
                question: {
                    fa: "چرا گوگل توضیح مرا عوض کرد؟",
                    en: "Why did Google change my description?",
                },
                answer: {
                    fa: "گوگل ممکن است بخشی از صفحه را که به جستجوی کاربر نزدیک‌تر است نشان دهد. هیچ ابزاری نمی‌تواند این را پیش‌بینی کند.",
                    en: "Google may show a part of the page that fits the search better. No tool can predict this.",
                },
            },
        ],
    },
    example: "HandyWeb Tools",
};

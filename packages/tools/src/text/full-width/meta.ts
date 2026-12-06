import type { ToolDefinition } from "@handyweb/core";

export const fullWidthMeta: ToolDefinition = {
    id: "full-width",
    slug: "full-width",
    aliases: [
        "full-width-converter",
        "half-width-converter",
        "fullwidth-to-halfwidth",
        "zenkaku-hankaku",
    ],
    category: "text",
    alsoIn: [],
    related: ["unicode-explorer", "text-cleaner"],
    tags: ["full-width", "half-width", "unicode"],
    title: { fa: "تبدیل تمام‌پهنا و نیم‌پهنا", en: "Full-Width and Half-Width Converter" },
    seoTitle: {
        fa: "تبدیل تمام‌پهنا و نیم‌پهنا: حروف و اعداد لاتین",
        en: "Full-Width and Half-Width Converter",
    },
    description: {
        fa: "حروف، رقم‌ها و نشانه‌های لاتین تمام‌پهنا مانند Ａ و ２ را به شکل معمولی برگردانید، یا متن معمولی را تمام‌پهنا کنید.",
        en: "Turn full-width Latin letters, digits, and punctuation such as Ａ and ２ into normal characters, or make normal text full-width.",
    },
    keywords: {
        fa: ["تمام پهنا", "نیم پهنا", "full width", "حروف تمام عرض"],
        en: [
            "full width to half width",
            "half width to full width",
            "full width converter",
            "fullwidth text",
            "zenkaku hankaku",
        ],
    },
    presets: [
        {
            id: "full",
            title: { fa: "تبدیل به تمام‌پهنا", en: "Full-Width Text Generator" },
            keywords: { fa: ["متن تمام پهنا"], en: ["fullwidth text generator"] },
            options: { mode: "full" },
        },
    ],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["text"],
    limits: { maxInputBytes: 5_000_000 },
    limitations: {
        fa: "تنها نویسه‌های چاپی ASCII و فاصله تبدیل می‌شوند. کاتاکانای نیم‌پهنای ژاپنی و حروف فارسی دست نمی‌خورند.",
        en: "Only printable ASCII characters and spaces are converted. Japanese half-width katakana and Persian letters do not change.",
    },
    guide: {
        steps: [
            {
                fa: "«نیم‌پهنا» یا «تمام‌پهنا» را برگزینید.",
                en: "Choose Half-Width or Full-Width.",
            },
            { fa: "متن را بچسبانید.", en: "Paste the text." },
            { fa: "خروجی را کپی کنید.", en: "Copy the output." },
        ],
        faq: [
            {
                question: { fa: "نویسه تمام‌پهنا چیست؟", en: "What is a full-width character?" },
                answer: {
                    fa: "نویسه تمام‌پهنا به پهنای یک نویسه چینی یا ژاپنی است، مانند Ａ به جای A. این نویسه‌ها از صفحه‌کلیدهای آسیای شرقی می‌آیند و جست‌وجو و مقایسه متن را خراب می‌کنند.",
                    en: "A full-width character is as wide as a Chinese or Japanese character, such as Ａ instead of A. They come from East Asian keyboards and break search and text comparison.",
                },
            },
        ],
    },
    example: "ＨａｎｄｙＷｅｂ　２０２６",
};

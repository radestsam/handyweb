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
    title: { fa: "تبدیل حروف تمام‌عرض و نیم‌عرض", en: "Full-Width and Half-Width Converter" },
    seoTitle: {
        fa: "تبدیل حروف تمام‌عرض و نیم‌عرض به متن معمولی",
        en: "Full-Width and Half-Width Converter Online",
    },
    description: {
        fa: "حروف و اعداد تمام‌عرض مثل ＡＢＣ و ２０２６ را به متن معمولی برگردانید، یا متن معمولی را تمام‌عرض کنید. این نویسه‌ها معمولا از متن چینی و ژاپنی کپی می‌شوند و جست‌وجو را خراب می‌کنند.",
        en: "Turn full-width characters like ＡＢＣ and １２３ back into normal text, or make ｗｉｄｅ aesthetic text from normal letters. Fixes text copied from Chinese or Japanese sources.",
    },
    keywords: {
        fa: ["حروف تمام عرض", "تبدیل تمام عرض به نیم عرض", "نیم عرض", "full width"],
        en: [
            "full width to half width",
            "fullwidth text generator",
            "aesthetic text generator",
            "half width to full width",
            "zenkaku hankaku converter",
        ],
    },
    presets: [
        {
            id: "full",
            title: { fa: "ساخت متن تمام‌عرض", en: "Full-Width Text Generator" },
            keywords: { fa: ["متن تمام عرض"], en: ["aesthetic text"] },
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
        fa: "فقط حروف انگلیسی، عددها، نشانه‌ها و فاصله تبدیل می‌شوند. حروف فارسی و کاتاکانای نیم‌عرض ژاپنی همان می‌مانند.",
        en: "Only English letters, digits, symbols, and spaces change. Persian letters and Japanese half-width katakana stay as they are.",
    },
    guide: {
        steps: [
            {
                fa: "«نیم‌عرض» یا «تمام‌عرض» را انتخاب کنید.",
                en: "Choose Half-Width or Full-Width.",
            },
            { fa: "متن را بچسبانید.", en: "Paste the text." },
            { fa: "نتیجه را کپی کنید.", en: "Copy the result." },
        ],
        faq: [
            {
                question: { fa: "حرف تمام‌عرض چیست؟", en: "What is a full-width character?" },
                answer: {
                    fa: "حرف تمام‌عرض هم‌پهنای یک حرف چینی یا ژاپنی است، مثل Ａ به جای A. ظاهرش شبیه حرف معمولی است، اما کامپیوتر آن را حرف دیگری می‌بیند. برای همین جست‌وجو، فرم‌ها و مقایسه متن با آن درست کار نمی‌کنند.",
                    en: "A full-width character is as wide as a Chinese or Japanese character, such as Ａ instead of A. It looks like a normal letter, but computers treat it as a different one, so search, forms, and text comparison fail on it.",
                },
            },
        ],
    },
    example: "ＨａｎｄｙＷｅｂ　２０２６",
};

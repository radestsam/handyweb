import type { ToolDefinition } from "@handyweb/core";

export const rot13Meta: ToolDefinition = {
    id: "rot13",
    slug: "rot13",
    aliases: ["rot47", "rot13-encoder", "rot13-decoder", "rot47-encoder", "rot13-rot47"],
    category: "encoding",
    alsoIn: ["text"],
    related: ["base64", "reverse-text"],
    tags: ["rot13", "rot47", "encode", "decode"],
    title: { fa: "رمزگشایی و رمزگذاری ROT13", en: "ROT13 Decoder and Encoder" },
    seoTitle: {
        fa: "رمزگشایی و رمزگذاری ROT13 و ROT47",
        en: "ROT13 Decoder and Encoder, with ROT47",
    },
    description: {
        fa: "رمزگشایی و رمزگذاری ROT13 در یک قدم. برای عددها و نشانه‌ها ROT47 را بزنید. متن را بچسبانید و نتیجه را کپی کنید.",
        en: "Decode or encode ROT13 text in one step, and switch to ROT47 for numbers and symbols. Paste the text and copy the result.",
    },
    keywords: {
        fa: ["رمزگشایی ROT13", "رمزگذاری ROT13", "رمز ROT13", "ROT13", "ROT47"],
        en: ["rot13 decoder", "rot13 encoder", "rot13 translator", "rot13 cipher", "rot47 decoder"],
    },
    presets: [
        {
            id: "rot47",
            title: { fa: "رمزگذاری ROT47", en: "ROT47 Encoder and Decoder" },
            keywords: { fa: ["ROT47"], en: ["rot47"] },
            options: { mode: "rot47" },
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
        fa: "ROT13 و ROT47 رمزنگاری نیستند و چیزی را امن نمی‌کنند. ROT13 فقط حروف انگلیسی را عوض می‌کند و ROT47 حروف، عددها و نشانه‌های ASCII را. حروف فارسی همان می‌مانند.",
        en: "ROT13 and ROT47 are not encryption and keep nothing safe. ROT13 changes English letters only. ROT47 also changes digits and symbols. Persian letters stay as they are.",
    },
    guide: {
        steps: [
            { fa: "ROT13 یا ROT47 را برگزینید.", en: "Choose ROT13 or ROT47." },
            { fa: "متن را بچسبانید.", en: "Paste the text." },
            {
                fa: "نتیجه را کپی کنید. برای برگرداندن متن، نتیجه را دوباره بچسبانید.",
                en: "Copy the result. To get the original back, paste the result in again.",
            },
        ],
        faq: [
            {
                question: { fa: "ROT13 به چه کاری می‌آید؟", en: "What is ROT13 used for?" },
                answer: {
                    fa: "برای پنهان کردن چیزی که نباید با یک نگاه خوانده شود: لو رفتن داستان فیلم، جواب معما یا شوخی در انجمن‌ها. خواننده اگر بخواهد، با یک کلیک آن را می‌خواند.",
                    en: "It hides text that people should not read at a glance: movie spoilers, puzzle answers, or punchlines on forums. A reader who wants to see it decodes it with one click.",
                },
            },
            {
                question: {
                    fa: "چرا رمزگذاری و رمزگشایی یک کار است؟",
                    en: "Why do encoding and decoding work the same way?",
                },
                answer: {
                    fa: "ROT13 هر حرف را ۱۳ جا در الفبا جلو می‌برد. الفبای انگلیسی ۲۶ حرف دارد، پس اگر دو بار این کار را بکنید، به متن اول برمی‌گردید. ROT47 همین کار را با ۹۴ نویسه و ۴۷ جا می‌کند.",
                    en: "ROT13 moves each letter 13 places along the alphabet. The English alphabet has 26 letters, so doing it twice brings you back to the original text. ROT47 does the same with 94 characters and 47 places.",
                },
            },
            {
                question: {
                    fa: "آیا ROT13 برای پنهان کردن رمز عبور خوب است؟",
                    en: "Is ROT13 good for hiding a password?",
                },
                answer: {
                    fa: "نه. ROT13 کلید ندارد و هر کسی آن را برمی‌گرداند. برای رمزنگاری واقعی ابزار AES-GCM را به کار ببرید.",
                    en: "No. ROT13 has no key, and anyone can reverse it. For real encryption, use the AES-GCM tool.",
                },
            },
        ],
    },
    example: "Hello, World!",
};

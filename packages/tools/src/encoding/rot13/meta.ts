import type { ToolDefinition } from "@handyweb/core";

export const rot13Meta: ToolDefinition = {
    id: "rot13",
    slug: "rot13",
    aliases: ["rot47", "rot13-encoder", "rot13-decoder", "rot47-encoder", "rot13-rot47"],
    category: "encoding",
    alsoIn: ["text"],
    related: ["base64", "reverse-text"],
    tags: ["rot13", "rot47", "encode", "decode"],
    title: { fa: "رمزگذاری ROT13 و ROT47", en: "ROT13 and ROT47 Encoder" },
    seoTitle: {
        fa: "رمزگذاری ROT13 و ROT47 و برگرداندن آن",
        en: "ROT13 and ROT47 Encoder and Decoder",
    },
    description: {
        fa: "متن را با ROT13 یا ROT47 بچرخانید و برگردانید. همان کار متن را هم رمزگذاری و هم رمزگشایی می‌کند.",
        en: "Rotate text with ROT13 or ROT47, and turn it back. The same step encodes and decodes.",
    },
    keywords: {
        fa: ["ROT13", "ROT47", "رمزگذاری ROT13", "رمزگشایی ROT13"],
        en: ["rot13", "rot47", "rot13 decoder", "rot13 encoder", "rot47 decoder"],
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
        fa: "ROT13 و ROT47 رمزنگاری نیستند و چیزی را امن نمی‌کنند. ROT13 تنها حروف لاتین را می‌چرخاند و ROT47 تنها نویسه‌های چاپی ASCII را. حروف فارسی دست نمی‌خورند.",
        en: "ROT13 and ROT47 are not encryption and keep nothing safe. ROT13 rotates Latin letters only, and ROT47 printable ASCII characters only. Persian letters do not change.",
    },
    guide: {
        steps: [
            { fa: "ROT13 یا ROT47 را برگزینید.", en: "Choose ROT13 or ROT47." },
            { fa: "متن را بچسبانید.", en: "Paste the text." },
            {
                fa: "خروجی را کپی کنید. برای برگرداندن، خروجی را دوباره در ورودی بگذارید.",
                en: "Copy the output. To turn it back, put the output in the input again.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا رمزگذاری و رمزگشایی یک دکمه دارند؟",
                    en: "Why is there one step for encoding and decoding?",
                },
                answer: {
                    fa: "ROT13 هر حرف را ۱۳ جا جلو می‌برد و الفبای لاتین ۲۶ حرف دارد، پس دو بار چرخاندن متن اول را برمی‌گرداند. ROT47 همین کار را با ۹۴ نویسه و ۴۷ جا می‌کند.",
                    en: "ROT13 moves each letter 13 places, and the Latin alphabet has 26 letters, so two rotations give back the first text. ROT47 does the same with 94 characters and 47 places.",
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

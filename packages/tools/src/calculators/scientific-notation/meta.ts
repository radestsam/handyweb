import type { ToolDefinition } from "@handyweb/core";

export const scientificNotationMeta: ToolDefinition = {
    id: "scientific-notation",
    slug: "scientific-notation",
    aliases: [
        "scientific-notation-converter",
        "e-notation-converter",
        "engineering-notation",
        "standard-form-calculator",
    ],
    category: "calculators",
    alsoIn: [],
    related: ["number-base", "unit-converter"],
    tags: ["scientific", "notation", "exponent", "math"],
    title: { fa: "تبدیل نماد علمی", en: "Scientific Notation Converter" },
    seoTitle: {
        fa: "تبدیل نماد علمی به عدد اعشاری و برعکس",
        en: "Scientific Notation Converter and Calculator",
    },
    description: {
        fa: "عدد را به نماد علمی، نماد E و نماد مهندسی تبدیل کنید و برعکس، با گرد کردن به رقم‌های بامعنا و بدون از دست رفتن رقم.",
        en: "Convert numbers to scientific, E, and engineering notation and back, with rounding to significant figures and no lost digits.",
    },
    keywords: {
        fa: ["نماد علمی", "تبدیل نماد علمی", "نماد مهندسی", "ارقام بامعنا", "نماد علمی اعداد"],
        en: [
            "scientific notation converter",
            "scientific notation calculator",
            "e notation",
            "engineering notation",
            "significant figures",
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
    outputKinds: ["text"],
    limits: { maxInputBytes: 1000 },
    limitations: {
        fa: "ورودی تا ۱۰۰۰ نویسه. شکل اعشاری تنها برای توان‌های ۱۰۰۰- تا ۱۰۰۰ نشان داده می‌شود. گرد کردن نیمه را به سوی دور از صفر گرد می‌کند.",
        en: "Input up to 1000 characters. The decimal form is shown only for exponents from -1000 to 1000. Rounding takes a half away from zero.",
    },
    guide: {
        steps: [
            {
                fa: "عدد را بنویسید، معمولی یا به نماد علمی.",
                en: "Type the number, plain or in scientific notation.",
            },
            {
                fa: "اگر می‌خواهید، شمار رقم‌های بامعنا را بنویسید.",
                en: "If you want, type the number of significant figures.",
            },
            { fa: "هر شکل را جدا کپی کنید.", en: "Copy each form on its own." },
        ],
        faq: [
            {
                question: { fa: "نماد علمی چیست؟", en: "What is scientific notation?" },
                answer: {
                    fa: "در نماد علمی عدد به شکل a × 10ⁿ نوشته می‌شود که a از ۱ تا کمتر از ۱۰ است. برای نمونه ۱۲۳۴۰۰ می‌شود 1.234 × 10⁵.",
                    en: "Scientific notation writes a number as a × 10ⁿ, where a is from 1 to less than 10. For example, 123400 is 1.234 × 10⁵.",
                },
            },
            {
                question: {
                    fa: "نماد مهندسی چه فرقی دارد؟",
                    en: "How is engineering notation different?",
                },
                answer: {
                    fa: "در نماد مهندسی توان همیشه مضربی از ۳ است، مانند 123.4 × 10³. این توان‌ها با پیشوندهایی مانند کیلو، مگا و میلی جور درمی‌آیند.",
                    en: "In engineering notation the exponent is always a multiple of 3, such as 123.4 × 10³. These exponents match prefixes such as kilo, mega, and milli.",
                },
            },
        ],
    },
    example: "0.00056",
};

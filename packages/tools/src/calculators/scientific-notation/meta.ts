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
        fa: "تبدیل نماد علمی به عدد معمولی و برعکس",
        en: "Scientific Notation Converter and Calculator",
    },
    description: {
        fa: "عدد را به نماد علمی (مثل 1.5 × 10³)، نماد E و نماد مهندسی تبدیل کنید یا نماد علمی را به عدد معمولی برگردانید. اگر لازم است، با ارقام بامعنا گرد کنید.",
        en: "Convert any number to scientific notation, E notation, or engineering notation, and back to a standard number. Round to significant figures if you need to.",
    },
    keywords: {
        fa: [
            "نماد علمی",
            "تبدیل عدد به نماد علمی",
            "نماد علمی اعداد",
            "نماد علمی به عدد معمولی",
            "ارقام بامعنا",
            "نماد مهندسی",
        ],
        en: [
            "scientific notation calculator",
            "scientific notation converter",
            "standard form calculator",
            "e notation",
            "engineering notation",
            "significant figures calculator",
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
        fa: "ورودی تا ۱۰۰۰ کاراکتر. عدد معمولی فقط برای توان‌های ۱۰۰۰- تا ۱۰۰۰ نشان داده می‌شود. در گرد کردن، رقم ۵ به بالا گرد می‌شود.",
        en: "Input up to 1000 characters. The standard number is shown only for exponents from -1000 to 1000. When rounding, a 5 rounds away from zero.",
    },
    guide: {
        steps: [
            {
                fa: "عدد را بنویسید، چه معمولی چه با نماد علمی.",
                en: "Type the number, either as a standard number or in scientific notation.",
            },
            {
                fa: "اگر می‌خواهید، تعداد ارقام بامعنا را بنویسید.",
                en: "If you want, type the number of significant figures.",
            },
            { fa: "هر نتیجه را جدا کپی کنید.", en: "Copy the form you need." },
        ],
        faq: [
            {
                question: { fa: "نماد علمی چیست؟", en: "What is scientific notation?" },
                answer: {
                    fa: "نماد علمی راهی برای نوشتن عددهای خیلی بزرگ یا خیلی کوچک است: a × 10ⁿ، که a از ۱ تا کمتر از ۱۰ است. مثلا ۱۲۳۴۰۰ می‌شود 1.234 × 10⁵ و ۰٫۰۰۰۵۶ می‌شود 5.6 × 10⁻⁴.",
                    en: "Scientific notation is a short way to write very large or very small numbers: a × 10ⁿ, where a is from 1 to less than 10. For example, 123400 is 1.234 × 10⁵, and 0.00056 is 5.6 × 10⁻⁴.",
                },
            },
            {
                question: {
                    fa: "عدد را چطور به نماد علمی بنویسیم؟",
                    en: "How do you write a number in scientific notation?",
                },
                answer: {
                    fa: "ممیز را آن‌قدر جابه‌جا کنید که فقط یک رقم غیرصفر جلوی آن بماند. تعداد جابه‌جایی‌ها توان ۱۰ است: اگر ممیز را به چپ بردید مثبت، و اگر به راست بردید منفی. برای ۴۵۰۰، ممیز سه جا به چپ می‌رود و می‌شود 4.5 × 10³.",
                    en: "Move the decimal point until one nonzero digit is left in front of it. The number of places you moved is the power of 10: positive if you moved left, negative if you moved right. For 4500, the point moves three places left, so it is 4.5 × 10³.",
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

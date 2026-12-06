import type { LocalizedText } from "@handyweb/core";

export const strings = {
    input: { fa: "عدد", en: "Number" },
    hint: {
        fa: "یک عدد معمولی، یا به نماد علمی مانند 1.5e-3 یا 1.5 × 10^-3.",
        en: "A plain number, or a number in scientific notation such as 1.5e-3 or 1.5 × 10^-3.",
    },
    figures: { fa: "رقم‌های بامعنا (اختیاری)", en: "Significant figures (optional)" },
    figuresError: {
        fa: "رقم‌های بامعنا باید عددی صحیح از ۱ تا ۱۰۰ باشد.",
        en: "Significant figures must be a whole number from 1 to 100.",
    },
    scientific: { fa: "نماد علمی", en: "Scientific notation" },
    e: { fa: "نماد E", en: "E notation" },
    engineering: { fa: "نماد مهندسی", en: "Engineering notation" },
    decimal: { fa: "عدد اعشاری", en: "Decimal form" },
    tooLong: {
        fa: "توان بزرگ‌تر از ۱۰۰۰ است، پس شکل اعشاری نشان داده نمی‌شود.",
        en: "The exponent is larger than 1000, so the decimal form is not shown.",
    },
    significant: { fa: "رقم بامعنا", en: "significant figures" },
} as const satisfies Record<string, LocalizedText>;

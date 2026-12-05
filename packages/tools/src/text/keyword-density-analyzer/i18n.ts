import type { LocalizedText } from "@handyweb/core";

export const strings = {
    input: { fa: "متن", en: "Text" },
    inputPlaceholder: { fa: "متن را اینجا بنویسید یا بچسبانید", en: "Type or paste the text here" },
    size: { fa: "کلمه در هر عبارت", en: "Words in a phrase" },
    limit: { fa: "تعداد نتیجه", en: "Results" },
    skipStopWords: {
        fa: "حذف کلمات توقف (و، در، the، of …)",
        en: "Skip stop words (and, the, of, و, در …)",
    },
    words: { fa: "کلمه", en: "words" },
    unique: { fa: "کلمه یکتا", en: "unique words" },
    term: { fa: "عبارت", en: "Phrase" },
    count: { fa: "تعداد", en: "Count" },
    density: { fa: "تراکم", en: "Density" },
    report: { fa: "جدول (قابل کپی)", en: "Table (copyable)" },
    results: { fa: "پرتکرارترین‌ها", en: "Most frequent" },
    none: { fa: "عبارتی پیدا نشد.", en: "No phrases found." },
} as const satisfies Record<string, LocalizedText>;

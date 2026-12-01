import type { LocalizedText } from "@handyweb/core";

export const strings = {
    inputLabel: { fa: "ورودی: CSV", en: "Input: CSV" },
    outputLabel: { fa: "خروجی: CSV", en: "Output: CSV" },
    header: { fa: "سطر نخست سرستون است", en: "The first row is a header" },
    columns: { fa: "ستون‌ها (به ترتیب خروجی)", en: "Columns (in output order)" },
    column: { fa: "ستون", en: "Column" },
    keep: { fa: "نگه داشتن", en: "Keep" },
    rename: { fa: "نام تازه", en: "New name" },
    moveUp: { fa: "جابه‌جایی به بالا", en: "Move up" },
    moveDown: { fa: "جابه‌جایی به پایین", en: "Move down" },
    keepAll: { fa: "همه", en: "All" },
    keepNone: { fa: "هیچ", en: "None" },
    reset: { fa: "بازنشانی", en: "Reset" },
} as const satisfies Record<string, LocalizedText>;

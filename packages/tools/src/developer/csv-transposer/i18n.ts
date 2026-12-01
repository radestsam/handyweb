import type { LocalizedText } from "@handyweb/core";

export const strings = {
    outDelimiter: { fa: "جداکننده خروجی", en: "Output delimiter" },
    same: { fa: "مانند ورودی", en: "Same as input" },
    comma: { fa: "ویرگول", en: "Comma" },
    semicolon: { fa: "نقطه‌ویرگول", en: "Semicolon" },
    tab: { fa: "تب", en: "Tab" },
    inputLabel: { fa: "ورودی: CSV", en: "Input: CSV" },
    outputLabel: { fa: "خروجی: CSV جابه‌جاشده", en: "Output: transposed CSV" },
    size: { fa: "اندازه خروجی", en: "Output size" },
    rows: { fa: "سطر", en: "rows" },
    columns: { fa: "ستون", en: "columns" },
} as const satisfies Record<string, LocalizedText>;

import type { LocalizedText } from "@handyweb/core";

export const strings = {
    nested: {
        fa: "جدول تودرتو برای شیء و آرایه درونی",
        en: "Nested tables for inner objects and arrays",
    },
    style: { fa: "افزودن CSS ساده", en: "Add basic CSS" },
    preview: { fa: "پیش‌نمایش (تا ۲۰۰ سطر)", en: "Preview (up to 200 rows)" },
} as const satisfies Record<string, LocalizedText>;

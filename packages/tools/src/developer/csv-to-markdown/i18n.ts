import type { LocalizedText } from "@handyweb/core";

export const strings = {
    align: { fa: "چینش ستون‌ها", en: "Column alignment" },
    auto: { fa: "خودکار", en: "Auto" },
    left: { fa: "چپ", en: "Left" },
    center: { fa: "وسط", en: "Center" },
    right: { fa: "راست", en: "Right" },
    none: { fa: "هیچ", en: "None" },
    pad: { fa: "هم‌عرض کردن ستون‌ها", en: "Pad the columns" },
    header: { fa: "سطر نخست سرستون است", en: "The first row is a header" },
    preview: { fa: "پیش‌نمایش (تا ۲۰۰ سطر)", en: "Preview (up to 200 rows)" },
} as const satisfies Record<string, LocalizedText>;

import type { LocalizedText } from "@handyweb/core";
import type { Align } from "./logic";

export const strings = {
    paste: { fa: "چسباندن جدول Markdown (اختیاری)", en: "Paste a Markdown table (optional)" },
    grid: { fa: "جدول", en: "Table" },
    row: { fa: "سطر", en: "Row" },
    column: { fa: "ستون", en: "Column" },
    rowActions: { fa: "حذف سطر", en: "Row actions" },
    header: { fa: "سرستون", en: "Header" },
    align: { fa: "چینش ستون", en: "Column alignment" },
    deleteColumn: { fa: "حذف ستون", en: "Delete column" },
    deleteRow: { fa: "حذف سطر", en: "Delete row" },
    cell: { fa: "خانه", en: "Cell" },
    pad: { fa: "هم‌عرض کردن ستون‌ها", en: "Pad the columns" },
} as const satisfies Record<string, LocalizedText>;

export const alignLabels: Record<Align, LocalizedText> = {
    none: { fa: "پیش‌فرض", en: "Default" },
    left: { fa: "چپ", en: "Left" },
    center: { fa: "وسط", en: "Center" },
    right: { fa: "راست", en: "Right" },
};

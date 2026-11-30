import type { LocalizedText } from "@handyweb/core";

export const strings = {
    paste: { fa: "چسباندن از صفحه‌گسترده (اختیاری)", en: "Paste from a spreadsheet (optional)" },
    pasteHint: {
        fa: "خانه‌ها را از Excel یا Google Sheets کپی کنید و اینجا بچسبانید.",
        en: "Copy cells from Excel or Google Sheets, and paste them here.",
    },
    rows: { fa: "سطرها", en: "Rows" },
    columns: { fa: "ستون‌ها", en: "Columns" },
    caption: { fa: "عنوان جدول", en: "Caption" },
    className: { fa: "کلاس CSS", en: "CSS class" },
    headerRow: { fa: "سطر نخست سرستون است", en: "The first row is a header" },
    headerColumn: { fa: "ستون نخست سرسطر است", en: "The first column is a header" },
    style: { fa: "افزودن CSS ساده", en: "Add basic CSS" },
    cell: { fa: "خانه", en: "Cell" },
    needCells: { fa: "دست‌کم یک خانه را پر کنید.", en: "Fill in at least one cell." },
} as const satisfies Record<string, LocalizedText>;

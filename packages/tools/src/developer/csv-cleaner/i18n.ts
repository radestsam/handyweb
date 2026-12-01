import type { LocalizedText } from "@handyweb/core";
import type { CleanReport } from "./logic";

export const strings = {
    steps: { fa: "کارهای پاک‌سازی", en: "Cleaning steps" },
    header: { fa: "سطر نخست سرستون است", en: "The first row is a header" },
    inputLabel: { fa: "ورودی: CSV", en: "Input: CSV" },
    outputLabel: { fa: "خروجی: CSV پاک‌شده", en: "Output: cleaned CSV" },
    fileHint: { fa: "فایل CSV یا TSV", en: "A CSV or TSV file" },
    report: { fa: "دگرگونی‌ها", en: "Changes" },
    noChanges: { fa: "چیزی برای پاک‌سازی نبود.", en: "Nothing needed cleaning." },
    rows: { fa: "سطر", en: "rows" },
    columns: { fa: "ستون", en: "columns" },
} as const satisfies Record<string, LocalizedText>;

export const stepLabels = {
    trim: { fa: "حذف فاصله آغاز و پایان خانه‌ها", en: "Trim spaces around cells" },
    collapseSpaces: { fa: "یکی کردن فاصله‌های پشت سر هم", en: "Collapse repeated spaces" },
    emptyRows: { fa: "حذف سطرهای خالی", en: "Remove empty rows" },
    emptyColumns: { fa: "حذف ستون‌های خالی", en: "Remove empty columns" },
    duplicates: { fa: "حذف سطرهای تکراری", en: "Remove duplicate rows" },
    fixWidth: { fa: "یکسان کردن شمار ستون‌ها", en: "Make every row the same width" },
    latinDigits: { fa: "تبدیل رقم‌های فارسی به لاتین", en: "Persian digits to Latin digits" },
    invisible: {
        fa: "حذف نویسه‌های نامرئی (نیم‌فاصله می‌ماند)",
        en: "Remove invisible characters (ZWNJ stays)",
    },
} as const satisfies Record<string, LocalizedText>;

export const reportLabels: Record<keyof CleanReport, LocalizedText> = {
    trimmed: { fa: "خانه‌های بی‌فاصله‌شده", en: "Cells trimmed" },
    collapsed: { fa: "خانه‌های با فاصله یکی‌شده", en: "Cells with collapsed spaces" },
    emptyRows: { fa: "سطرهای خالی حذف‌شده", en: "Empty rows removed" },
    emptyColumns: { fa: "ستون‌های خالی حذف‌شده", en: "Empty columns removed" },
    duplicates: { fa: "سطرهای تکراری حذف‌شده", en: "Duplicate rows removed" },
    widthFixed: { fa: "سطرهای هم‌اندازه‌شده", en: "Rows made the same width" },
    digits: { fa: "خانه‌های با رقم لاتین‌شده", en: "Cells with converted digits" },
    invisible: { fa: "خانه‌های با نویسه نامرئی", en: "Cells with invisible characters" },
};

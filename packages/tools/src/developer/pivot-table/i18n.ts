import type { LocalizedText } from "@handyweb/core";
import type { Aggregate } from "./logic";

export const strings = {
    rows: { fa: "سطرها بر پایه", en: "Rows by" },
    columns: { fa: "ستون‌ها بر پایه", en: "Columns by" },
    values: { fa: "مقدار", en: "Value" },
    aggregate: { fa: "محاسبه", en: "Calculation" },
    none: { fa: "هیچ", en: "None" },
    total: { fa: "جمع", en: "Total" },
    result: { fa: "جدول محوری", en: "Pivot table" },
    skipped: { fa: "خانه‌های غیرعددی کنار گذاشته‌شده", en: "Non-number cells left out" },
    largeLoaded: { fa: "فایل بزرگ بارگذاری شد.", en: "A large file is loaded." },
} as const satisfies Record<string, LocalizedText>;

export const aggregateLabels: Record<Aggregate, LocalizedText> = {
    count: { fa: "شمار", en: "Count" },
    sum: { fa: "جمع", en: "Sum" },
    average: { fa: "میانگین", en: "Average" },
    min: { fa: "کمینه", en: "Minimum" },
    max: { fa: "بیشینه", en: "Maximum" },
};

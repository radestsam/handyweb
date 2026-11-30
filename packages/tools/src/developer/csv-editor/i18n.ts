import type { LocalizedText } from "@handyweb/core";

export const strings = {
    source: { fa: "ورودی: CSV", en: "Input: CSV" },
    placeholder: {
        fa: "CSV را اینجا بچسبانید یا یک فایل برگزینید.",
        en: "Paste CSV here, or choose a file.",
    },
    largeLoaded: {
        fa: "فایل بزرگ بارگذاری شد. برای دیدن آن به جدول بروید.",
        en: "A large file is loaded. See it in the table.",
    },
    fileHint: { fa: "فایل CSV یا TSV", en: "A CSV or TSV file" },
    inDelimiter: { fa: "جداکننده ورودی", en: "Input delimiter" },
    outDelimiter: { fa: "جداکننده خروجی", en: "Output delimiter" },
    auto: { fa: "خودکار", en: "Auto" },
    same: { fa: "مانند ورودی", en: "Same as input" },
    header: { fa: "سطر نخست سرستون است", en: "The first row is a header" },
    table: { fa: "جدول", en: "Table" },
    rows: { fa: "سطر", en: "rows" },
    columns: { fa: "ستون", en: "columns" },
    rowNumber: { fa: "شماره سطر", en: "Row number" },
    columnName: { fa: "نام ستون", en: "Column name" },
    addRow: { fa: "سطر", en: "Row" },
    addColumn: { fa: "ستون", en: "Column" },
    deleteRow: { fa: "حذف سطر", en: "Delete row" },
    deleteColumn: { fa: "حذف ستون", en: "Delete column" },
    sortAsc: { fa: "مرتب‌سازی صعودی", en: "Sort ascending" },
    sortDesc: { fa: "مرتب‌سازی نزولی", en: "Sort descending" },
    pages: { fa: "صفحه‌ها", en: "Pages" },
    previous: { fa: "پیشین", en: "Previous" },
    next: { fa: "پسین", en: "Next" },
    note: {
        fa: "دگرگونی‌های جدول در ورودی نوشته نمی‌شوند. اگر ورودی را ویرایش کنید، جدول از نو ساخته می‌شود.",
        en: "Edits in the table do not change the input. If you edit the input, the table is made again.",
    },
} as const satisfies Record<string, LocalizedText>;

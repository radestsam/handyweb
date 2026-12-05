import type { LocalizedText } from "@handyweb/core";

export const strings = {
    mode: { fa: "تبدیل", en: "Convert" },
    toXlsx: { fa: "CSV به اکسل", en: "CSV to Excel" },
    toCsv: { fa: "اکسل به CSV", en: "Excel to CSV" },
    csvInput: { fa: "متن CSV", en: "CSV text" },
    csvPlaceholder: {
        fa: "متن CSV را بچسبانید یا فایل را بیندازید",
        en: "Paste CSV text, or drop a file",
    },
    delimiter: { fa: "جداکننده", en: "Delimiter" },
    auto: { fa: "خودکار", en: "Auto" },
    comma: { fa: "ویرگول (,)", en: "Comma (,)" },
    semicolon: { fa: "نقطه‌ویرگول (;)", en: "Semicolon (;)" },
    tab: { fa: "تب", en: "Tab" },
    sheetName: { fa: "نام برگه", en: "Sheet name" },
    detectNumbers: {
        fa: "مقدارهای عددی را عدد ذخیره کن (صفر ابتدایی و ارقام بلند متن می‌مانند)",
        en: "Store numeric values as numbers (leading zeros and long digits stay text)",
    },
    header: {
        fa: "سطر اول سرستون است (پررنگ و ثابت)",
        en: "The first row is a header (bold and frozen)",
    },
    rtl: { fa: "برگه راست‌به‌چپ", en: "Right-to-left sheet" },
    result: { fa: "نتیجه", en: "Result" },
    downloadXlsx: { fa: "دانلود XLSX", en: "Download XLSX" },
    downloadCsv: { fa: "دانلود CSV", en: "Download CSV" },
    sheet: { fa: "برگه", en: "Sheet" },
    bom: {
        fa: "افزودن BOM (برای باز شدن درست فارسی در اکسل)",
        en: "Add a BOM (so Excel reads Persian correctly)",
    },
    csvOutput: { fa: "خروجی CSV", en: "CSV output" },
    chooseXlsx: { fa: "یک فایل .xlsx بیندازید", en: "Drop an .xlsx file" },
    working: { fa: "در حال خواندن فایل…", en: "Reading the file…" },
    rows: { fa: "سطر", en: "rows" },
    columns: { fa: "ستون", en: "columns" },
    cutCells: {
        fa: "سلول بیش از ۳۲٬۷۶۷ نویسه بود و بریده شد",
        en: "cells were cut to 32,767 characters",
    },
    tooLargeToShow: {
        fa: "فایل بزرگ است و اینجا نشان داده نمی‌شود. آن را دانلود کنید.",
        en: "The file is large and is not shown here. Download it.",
    },
    needFile: { fa: "فایل را انتخاب کنید.", en: "Choose a file." },
} as const satisfies Record<string, LocalizedText>;

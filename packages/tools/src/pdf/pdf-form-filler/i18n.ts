import type { LocalizedText } from "@handyweb/core";

export const strings = {
    pages: { fa: "برگه", en: "pages" },
    fields: { fa: "فیلد", en: "fields" },
    another: { fa: "PDF دیگر", en: "Another PDF" },
    none: {
        fa: "این PDF فیلد قابل پر شدن ندارد.",
        en: "This PDF has no fillable fields.",
    },
    truncated: {
        fa: "این PDF فیلد بیشتری دارد که نشان داده نمی‌شود.",
        en: "This PDF has more fields than the tool shows.",
    },
    skipped: {
        fa: "فیلدهای دکمه و امضا نادیده گرفته شدند.",
        en: "Button and signature fields were skipped.",
    },
    readOnly: { fa: "فقط خواندنی", en: "read-only" },
    noChoice: { fa: "بدون انتخاب", en: "No choice" },
    flatten: {
        fa: "یکپارچه‌سازی (فیلدها پس از پر شدن ویرایش‌شدنی نباشند)",
        en: "Flatten (the fields cannot be edited after filling)",
    },
    apply: { fa: "ساخت PDF", en: "Make PDF" },
    result: { fa: "PDF پرشده", en: "Filled PDF" },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۱۰۰ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (100 MB).",
    },
    reading: { fa: "در حال خواندن…", en: "Reading…" },
    note: {
        fa: "فقط فیلدهای فرم پر می‌شوند و روی محتوای برگه چیزی نوشته نمی‌شود. نتیجه را پیش از ارسال در یک نمایشگر PDF بررسی کنید.",
        en: "Only the form fields are filled, and nothing is written on top of the page. Check the result in a PDF viewer before you send it.",
    },
} as const satisfies Record<string, LocalizedText>;

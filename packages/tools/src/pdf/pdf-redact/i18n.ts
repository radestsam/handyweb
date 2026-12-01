import type { LocalizedText } from "@handyweb/core";

export const strings = {
    pages: { fa: "برگه", en: "pages" },
    another: { fa: "PDF دیگر", en: "Another PDF" },
    boxes: { fa: "کادر", en: "boxes" },
    hint: {
        fa: "روی برگه بکشید تا ناحیه‌ای را برای حذف نشانه بگذارید.",
        en: "Drag on the page to mark an area to remove.",
    },
    previous: { fa: "برگهٔ پیشین", en: "Previous page" },
    next: { fa: "برگهٔ بعدی", en: "Next page" },
    pageOf: { fa: "برگهٔ", en: "Page" },
    of: { fa: "از", en: "of" },
    preview: { fa: "پیش‌نمایش برگه", en: "Page preview" },
    undo: { fa: "برگرداندن آخرین کادر", en: "Undo last box" },
    clearPage: { fa: "پاک کردن کادرهای این برگه", en: "Clear boxes on this page" },
    apply: { fa: "حذف ناحیه‌ها و ساخت PDF", en: "Remove areas and make PDF" },
    result: { fa: "PDF پس از حذف", en: "Redacted PDF" },
    summary: {
        fa: "برگه‌های دارای کادر به تصویر تبدیل شدند",
        en: "Pages with a box became pictures",
    },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۱۰۰ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (100 MB).",
    },
    reading: { fa: "در حال خواندن…", en: "Reading…" },
    note: {
        fa: "هر برگه‌ای که کادر دارد به تصویر تبدیل می‌شود: متن آن دیگر جستجوپذیر نیست و حجم فایل می‌تواند بیشتر شود. فراداده، نشانک‌ها و فرم فایل پاک می‌شوند. پیش از ارسال، فایل خروجی را باز کنید و بررسی کنید.",
        en: "Every page with a box becomes a picture: its text is no longer searchable, and the file can get larger. The metadata, bookmarks, and form of the file are removed. Open the output and check it before you share it.",
    },
} as const satisfies Record<string, LocalizedText>;

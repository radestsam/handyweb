import type { LocalizedText } from "@handyweb/core";

export const strings = {
    another: { fa: "فایل دیگر", en: "Another file" },
    pageSize: { fa: "اندازهٔ برگه", en: "Page size" },
    fit: { fa: "اندازهٔ خود تصویر", en: "Fit to the picture" },
    a4: { fa: "A4", en: "A4" },
    letter: { fa: "Letter", en: "Letter" },
    margin: { fa: "حاشیه", en: "Margin" },
    none: { fa: "بدون حاشیه", en: "None" },
    small: { fa: "کوچک", en: "Small" },
    large: { fa: "بزرگ", en: "Large" },
    pages: { fa: "برگه", en: "pages" },
    apply: { fa: "ساخت PDF", en: "Make PDF" },
    result: { fa: "PDF ساخته‌شده", en: "PDF made" },
    skipped: {
        fa: "برگه خوانده نشد و نادیده گرفته شد.",
        en: "pages could not be read and were skipped.",
    },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۲۰۰ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (200 MB).",
    },
    reading: { fa: "در حال خواندن…", en: "Reading…" },
    preparing: { fa: "در حال آماده‌سازی برگه‌ها…", en: "Preparing the pages…" },
    note: {
        fa: "CBZ (فایل ZIP تصویرها) و CBR (فایل RAR تصویرها) پشتیبانی می‌شود. برگه‌ها به ترتیب شمارهٔ نام فایل‌ها چیده می‌شوند. JPEG و PNG بدون تغییر در PDF می‌روند. CBR با گذرواژه خوانده نمی‌شود.",
        en: "CBZ (a ZIP file of pictures) and CBR (a RAR file of pictures) are supported. The pages follow the numbers in the file names. JPEG and PNG go into the PDF unchanged. A CBR with a password is not read.",
    },
} as const satisfies Record<string, LocalizedText>;

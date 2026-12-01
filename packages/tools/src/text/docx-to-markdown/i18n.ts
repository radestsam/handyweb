import type { LocalizedText } from "@handyweb/core";

export const strings = {
    another: { fa: "فایل دیگر", en: "Another file" },
    images: { fa: "تصویرها", en: "Pictures" },
    skip: { fa: "حذف تصویرها", en: "Leave them out" },
    embed: { fa: "گذاشتن درون متن", en: "Put them in the text" },
    markdown: { fa: "Markdown", en: "Markdown" },
    download: { fa: "دانلود Markdown", en: "Download Markdown" },
    reading: { fa: "در حال تبدیل…", en: "Converting…" },
    empty: {
        fa: "در این فایل متنی پیدا نشد.",
        en: "No text was found in this file.",
    },
    picturesFound: { fa: "تصویر در فایل", en: "pictures in the file" },
    warnings: {
        fa: "هشدار از مبدل (مثلاً سبکی که شناخته نشد)",
        en: "notes from the converter (for example, a style it did not know)",
    },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۵۰ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (50 MB).",
    },
    note: {
        fa: "سرتیتر، فهرست، جدول، پررنگ و کج، پیوند، پاورقی و تصویر از سبک‌های Word خوانده می‌شود. ترتیب و چینش برگه، رنگ، فونت و جعبه‌های متن بیرون نمی‌آید. نتیجه را بررسی کنید.",
        en: "Headings, lists, tables, bold and italic text, links, footnotes, and pictures come from the Word styles. Page layout, colors, fonts, and text boxes are not kept. Check the result.",
    },
} as const satisfies Record<string, LocalizedText>;

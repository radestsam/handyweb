import type { LocalizedText } from "@handyweb/core";

export const strings = {
    pages: { fa: "برگه", en: "pages" },
    another: { fa: "PDF دیگر", en: "Another PDF" },
    skipSmall: {
        fa: "تصویرهای کوچک (کمتر از ۳۲ نقطه) را نادیده بگیر",
        en: "Skip small images (under 32 pixels)",
    },
    extract: { fa: "استخراج تصویرها", en: "Extract images" },
    found: { fa: "تصویر پیدا شد", en: "images found" },
    none: {
        fa: "تصویری در این PDF پیدا نشد.",
        en: "No images were found in this PDF.",
    },
    skipped: {
        fa: "تصویر خوانده نشد (JPEG 2000، CMYK، رنگ نمایه‌ای یا قالب‌های اسکن).",
        en: "images could not be read (JPEG 2000, CMYK, indexed color, or scan formats).",
    },
    truncated: {
        fa: "به حد مجاز رسیدیم و تصویرهای بیشتری نشان داده نمی‌شود.",
        en: "A limit was reached, so more images are not shown.",
    },
    onPages: { fa: "برگه", en: "Page" },
    size: { fa: "اندازه", en: "Size" },
    downloadOne: { fa: "دانلود", en: "Download" },
    downloadAll: { fa: "دانلود همه (ZIP)", en: "Download all (ZIP)" },
    preparing: { fa: "در حال ساخت تصویرها…", en: "Making the pictures…" },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۱۰۰ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (100 MB).",
    },
    reading: { fa: "در حال خواندن…", en: "Reading…" },
    alt: { fa: "تصویر استخراج‌شده", en: "Extracted image" },
    note: {
        fa: "تصویرها همان‌گونه که در فایل ذخیره شده‌اند بیرون می‌آیند: JPEGها بدون تغییر و بقیه به PNG. برش و چرخشی که در برگه اعمال شده بود دیده نمی‌شود. حق نشر تصویرها با صاحب آن‌هاست.",
        en: "Images come out as they are stored in the file: JPEGs unchanged and the others as PNG. Any crop or turn that the page applied is not included. The copyright of the images stays with their owner.",
    },
} as const satisfies Record<string, LocalizedText>;

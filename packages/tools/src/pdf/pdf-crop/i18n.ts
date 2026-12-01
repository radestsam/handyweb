import type { LocalizedText } from "@handyweb/core";

export const strings = {
    pages: { fa: "برگه", en: "pages" },
    another: { fa: "PDF دیگر", en: "Another PDF" },
    hint: {
        fa: "روی برگه بکشید تا بخشی که می‌ماند را تعیین کنید، یا حاشیه‌ها را به درصد بنویسید.",
        en: "Drag on the page to choose the part to keep, or type the margins as percentages.",
    },
    margins: { fa: "حاشیه‌هایی که بریده می‌شوند (درصد)", en: "Margins to cut (percent)" },
    top: { fa: "بالا", en: "Top" },
    right: { fa: "راست", en: "Right" },
    bottom: { fa: "پایین", en: "Bottom" },
    left: { fa: "چپ", en: "Left" },
    reset: { fa: "بدون برش", en: "Reset" },
    onPages: { fa: "برگه‌ها", en: "Pages" },
    current: { fa: "همین برگه", en: "This page" },
    all: { fa: "همهٔ برگه‌ها", en: "All pages" },
    previous: { fa: "برگهٔ پیشین", en: "Previous page" },
    next: { fa: "برگهٔ بعدی", en: "Next page" },
    pageOf: { fa: "برگهٔ", en: "Page" },
    of: { fa: "از", en: "of" },
    preview: { fa: "پیش‌نمایش برگه", en: "Page preview" },
    apply: { fa: "برش و ساخت PDF", en: "Crop and make PDF" },
    result: { fa: "PDF بریده‌شده", en: "Cropped PDF" },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۱۰۰ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (100 MB).",
    },
    reading: { fa: "در حال خواندن…", en: "Reading…" },
    note: {
        fa: "برش فقط بخشی را که نمایشگر نشان می‌دهد و چاپ می‌کند کوچک می‌کند. بخش بریده‌شده در فایل می‌ماند و با ابزارهای PDF دوباره دیده می‌شود. برای حذف واقعی اطلاعات از برش استفاده نکنید.",
        en: "Cropping only shrinks the part that a viewer shows and prints. The cut part stays in the file, and PDF tools can show it again. Do not use cropping to remove information for good.",
    },
} as const satisfies Record<string, LocalizedText>;

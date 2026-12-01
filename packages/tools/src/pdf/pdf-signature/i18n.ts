import type { LocalizedText } from "@handyweb/core";

export const strings = {
    pages: { fa: "برگه", en: "pages" },
    another: { fa: "PDF دیگر", en: "Another PDF" },
    source: { fa: "امضا", en: "Signature" },
    draw: { fa: "کشیدن", en: "Draw" },
    upload: { fa: "بارگذاری تصویر", en: "Upload a picture" },
    uploadHint: {
        fa: "تصویر PNG (با پس‌زمینهٔ شفاف) یا JPEG",
        en: "A PNG (with a clear background) or a JPEG",
    },
    chosen: { fa: "امضای انتخاب‌شده", en: "Chosen signature" },
    change: { fa: "تغییر امضا", en: "Change signature" },
    place: {
        fa: "روی برگه بزنید یا بکشید تا جای امضا را تعیین کنید.",
        en: "Select or drag on the page to place the signature.",
    },
    size: { fa: "اندازه", en: "Size" },
    onPages: { fa: "برگه‌ها", en: "Pages" },
    current: { fa: "همین برگه", en: "This page" },
    first: { fa: "برگهٔ نخست", en: "First page" },
    last: { fa: "برگهٔ آخر", en: "Last page" },
    all: { fa: "همهٔ برگه‌ها", en: "All pages" },
    previous: { fa: "برگهٔ پیشین", en: "Previous page" },
    next: { fa: "برگهٔ بعدی", en: "Next page" },
    pageOf: { fa: "برگهٔ", en: "Page" },
    of: { fa: "از", en: "of" },
    preview: { fa: "پیش‌نمایش برگه", en: "Page preview" },
    apply: { fa: "گذاشتن امضا و ساخت PDF", en: "Place the signature and make PDF" },
    result: { fa: "PDF امضاشده", en: "Signed PDF" },
    needSignature: {
        fa: "نخست یک امضا بکشید یا بارگذاری کنید.",
        en: "Draw or upload a signature first.",
    },
    needPlace: {
        fa: "نخست جای امضا را روی برگه تعیین کنید.",
        en: "Place the signature on the page first.",
    },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۱۰۰ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (100 MB).",
    },
    reading: { fa: "در حال خواندن…", en: "Reading…" },
    note: {
        fa: "این یک تصویر امضا روی برگه است، نه امضای دیجیتال رمزنگاری‌شده. چیزی ثابت نمی‌کند که چه کسی آن را گذاشته و هر ویرایشگر PDF می‌تواند آن را بردارد. برای کاری که قانون امضای دیجیتال می‌خواهد از این ابزار استفاده نکنید.",
        en: "This is a picture of a signature on the page, not a cryptographic digital signature. It does not prove who placed it, and any PDF editor can remove it. Do not use this tool where the law asks for a digital signature.",
    },
} as const satisfies Record<string, LocalizedText>;

import type { LocalizedText } from "@handyweb/core";
import type { WarningCode } from "./logic";

export const strings = {
    urls: { fa: "نشانی‌ها (هر خط یکی)", en: "URLs (one on each line)" },
    urlsPlaceholder: {
        fa: "https://example.com/\nhttps://example.com/about | 2026-12-01",
        en: "https://example.com/\nhttps://example.com/about | 2026-12-01",
    },
    defaultLastmod: {
        fa: "تاریخ lastmod برای خط‌های بدون تاریخ (اختیاری)",
        en: "lastmod date for lines without one (optional)",
    },
    output: { fa: "sitemap.xml", en: "sitemap.xml" },
    empty: { fa: "نشانی‌ها را بچسبانید.", en: "Paste the URLs." },
    line: { fa: "خط", en: "line" },
    count: { fa: "نشانی در فایل", en: "URLs in the file" },
} as const satisfies Record<string, LocalizedText>;

export const warningLabels: Record<WarningCode, LocalizedText> = {
    "bad-url": {
        fa: "نشانی خوانده نشد و حذف شد. نشانی باید کامل باشد و با http یا https شروع شود.",
        en: "The URL could not be read and was left out. A URL must be full and start with http or https.",
    },
    "bad-date": {
        fa: "تاریخ معتبر نیست. شکل درست: 2026-12-01.",
        en: "The date is not valid. The right form is 2026-12-01.",
    },
    "other-host": {
        fa: "این نشانی از میزبان دیگری است. نقشه سایت باید یک میزبان داشته باشد.",
        en: "This URL is from another host. A sitemap must use one host.",
    },
    duplicate: { fa: "نشانی تکراری حذف شد.", en: "A repeated URL was left out." },
    "too-many": {
        fa: "بیش از ۵۰٬۰۰۰ نشانی است. فایل را به چند نقشه سایت تقسیم کنید.",
        en: "There are more than 50,000 URLs. Split the list into several sitemaps.",
    },
    "too-large": {
        fa: "فایل از ۵۰ مگابایت بزرگ‌تر است.",
        en: "The file is larger than 50 MB.",
    },
    "long-url": {
        fa: "نشانی از ۲۰۴۸ نویسه بلندتر است.",
        en: "The URL is longer than 2,048 characters.",
    },
    fragment: {
        fa: "بخش #… نشانی حذف شد.",
        en: "The #fragment part of the URL was removed.",
    },
};

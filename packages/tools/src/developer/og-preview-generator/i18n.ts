import type { LocalizedText } from "@handyweb/core";
import type { WarningCode } from "./logic";

export const strings = {
    input: { fa: "تگ‌های meta یا کد HTML", en: "Meta tags or HTML" },
    inputPlaceholder: {
        fa: '<meta property="og:title" content="…">',
        en: '<meta property="og:title" content="…">',
    },
    openCard: { fa: "کارت Open Graph", en: "Open Graph card" },
    twitterCard: { fa: "کارت توییتر (X)", en: "Twitter (X) card" },
    report: { fa: "مقدارهای پیش‌نمایش (قابل کپی)", en: "Preview values (copyable)" },
    warnings: { fa: "هشدارها", en: "Warnings" },
    noWarnings: { fa: "هشداری نیست.", en: "No warnings." },
    noImage: { fa: "بدون تصویر", en: "No image" },
    imageNotLoaded: {
        fa: "تصویر باز نمی‌شود. نشانی:",
        en: "The image is not opened. Address:",
    },
    noTitle: { fa: "(بدون عنوان)", en: "(no title)" },
} as const satisfies Record<string, LocalizedText>;

export const warningLabels: Record<WarningCode, LocalizedText> = {
    "no-tags": { fa: "تگ meta پیدا نشد.", en: "No meta tags were found." },
    "no-og-title": { fa: "og:title ندارد.", en: "There is no og:title." },
    "no-og-description": { fa: "og:description ندارد.", en: "There is no og:description." },
    "no-og-image": { fa: "og:image ندارد.", en: "There is no og:image." },
    "no-og-url": { fa: "og:url ندارد.", en: "There is no og:url." },
    "image-relative": {
        fa: "og:image باید نشانی کامل با http یا https باشد.",
        en: "og:image must be a full URL with http or https.",
    },
    "no-twitter-card": { fa: "twitter:card ندارد.", en: "There is no twitter:card." },
    "twitter-card-unknown": {
        fa: "مقدار twitter:card شناخته نیست.",
        en: "The value of twitter:card is not known.",
    },
    "title-long": {
        fa: "عنوان از ۷۰ نویسه بلندتر است و ممکن است بریده شود.",
        en: "The title is longer than 70 characters, so it may be cut.",
    },
    "description-long": {
        fa: "توضیح از ۲۰۰ نویسه بلندتر است و ممکن است بریده شود.",
        en: "The description is longer than 200 characters, so it may be cut.",
    },
};

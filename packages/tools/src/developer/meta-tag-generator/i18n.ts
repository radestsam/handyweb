import type { LocalizedText } from "@handyweb/core";
import type { Warning } from "./logic";

export const strings = {
    title: { fa: "عنوان صفحه", en: "Page title" },
    description: { fa: "توضیح صفحه", en: "Page description" },
    canonical: { fa: "نشانی canonical", en: "Canonical URL" },
    siteName: { fa: "نام سایت", en: "Site name" },
    ogImage: { fa: "نشانی تصویر اشتراک‌گذاری", en: "Share image URL" },
    ogLocale: { fa: "زبان Open Graph (مثل fa_IR)", en: "Open Graph locale (such as fa_IR)" },
    twitterSite: { fa: "نام کاربری توییتر سایت", en: "Twitter handle of the site" },
    themeColor: { fa: "رنگ پوسته", en: "Theme color" },
    ogType: { fa: "نوع Open Graph", en: "Open Graph type" },
    twitterCard: { fa: "نوع کارت توییتر", en: "Twitter card type" },
    index: { fa: "اجازه ایندکس‌شدن", en: "Allow indexing" },
    follow: { fa: "اجازه دنبال‌کردن لینک‌ها", en: "Allow following links" },
    viewport: { fa: "افزودن viewport", en: "Add the viewport tag" },
    tags: { fa: "برچسب‌های HTML", en: "HTML tags" },
    characters: { fa: "نویسه", en: "characters" },
} as const satisfies Record<string, LocalizedText>;

export const warningLabels: Record<Warning, LocalizedText> = {
    "no-title": { fa: "عنوان لازم است.", en: "A title is needed." },
    "title-long": {
        fa: "عنوان از ۶۰ نویسه بیشتر است و ممکن است در نتایج بریده شود.",
        en: "The title is longer than 60 characters, so a search engine may cut it.",
    },
    "no-description": { fa: "توضیح لازم است.", en: "A description is needed." },
    "description-short": {
        fa: "توضیح کمتر از ۷۰ نویسه است و ممکن است کوتاه باشد.",
        en: "The description is shorter than 70 characters, so it may be too thin.",
    },
    "description-long": {
        fa: "توضیح از ۱۶۰ نویسه بیشتر است و ممکن است بریده شود.",
        en: "The description is longer than 160 characters, so a search engine may cut it.",
    },
    "canonical-relative": {
        fa: "نشانی canonical باید کامل باشد و با http یا https شروع شود.",
        en: "The canonical URL must be a full URL that starts with http or https.",
    },
    "image-relative": {
        fa: "نشانی تصویر باید کامل باشد و با http یا https شروع شود.",
        en: "The image URL must be a full URL that starts with http or https.",
    },
    "no-image": {
        fa: "بدون تصویر، پیوند در شبکه‌های اجتماعی بدون پیش‌نمایش تصویری می‌ماند.",
        en: "Without an image, a shared link has no picture in its preview.",
    },
    "bad-color": {
        fa: "رنگ باید شکل #rrggbb یا #rgb داشته باشد.",
        en: "A color must have the form #rrggbb or #rgb.",
    },
    "bad-locale": {
        fa: "زبان Open Graph باید مثل fa_IR باشد.",
        en: "The Open Graph locale must look like fa_IR.",
    },
};

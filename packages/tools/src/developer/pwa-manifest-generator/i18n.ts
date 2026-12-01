import type { LocalizedText } from "@handyweb/core";
import type { Warning } from "./logic";

export const strings = {
    name: { fa: "نام اپ", en: "App name" },
    shortName: { fa: "نام کوتاه (زیر آیکون)", en: "Short name (under the icon)" },
    description: { fa: "شرح", en: "Description" },
    lang: { fa: "زبان", en: "Language" },
    startUrl: { fa: "نشانی آغاز", en: "Start URL" },
    scope: { fa: "دامنه (scope)", en: "Scope" },
    themeColor: { fa: "رنگ پوسته", en: "Theme color" },
    backgroundColor: { fa: "رنگ پس‌زمینه", en: "Background color" },
    display: { fa: "نمایش", en: "Display" },
    dir: { fa: "جهت نوشتار", en: "Text direction" },
    icons: {
        fa: "آیکون‌ها (هر خط یکی؛ اندازه از نام خوانده می‌شود)",
        en: "Icons (one on each line; the size comes from the name)",
    },
    maskable: { fa: "افزودن نسخه maskable هر آیکون", en: "Add a maskable copy of each icon" },
    tags: { fa: "برچسب‌های HTML", en: "HTML tags" },
    needName: { fa: "نام اپ را بنویسید.", en: "Type the app name." },
} as const satisfies Record<string, LocalizedText>;

export const warningLabels: Record<Warning, LocalizedText> = {
    "no-name": { fa: "نام لازم است.", en: "A name is needed." },
    "short-name-long": {
        fa: "نام کوتاه بیش از ۱۲ نویسه است و زیر آیکون بریده می‌شود.",
        en: "The short name is longer than 12 characters, so it is cut under the icon.",
    },
    "no-192": {
        fa: "آیکون ۱۹۲×۱۹۲ برای نصب لازم است.",
        en: "A 192×192 icon is needed for installation.",
    },
    "no-512": {
        fa: "آیکون ۵۱۲×۵۱۲ برای صفحه آغاز لازم است.",
        en: "A 512×512 icon is needed for the splash screen.",
    },
    "bad-color": {
        fa: "رنگ باید شکل #rrggbb یا #rgb داشته باشد.",
        en: "A color must have the form #rrggbb or #rgb.",
    },
    scope: {
        fa: "نشانی آغاز بیرون از scope است.",
        en: "The start URL is outside the scope.",
    },
};

import type { LocalizedText } from "@handyweb/core";

export const strings = {
    title: { fa: "عنوان صفحه", en: "Page title" },
    description: { fa: "توضیح صفحه", en: "Page description" },
    url: { fa: "نشانی صفحه", en: "Page URL" },
    device: { fa: "دستگاه", en: "Device" },
    desktop: { fa: "دسکتاپ", en: "Desktop" },
    mobile: { fa: "موبایل", en: "Mobile" },
    titleLimit: { fa: "حد طول عنوان (نویسه)", en: "Title limit (characters)" },
    descriptionLimit: { fa: "حد طول توضیح (نویسه)", en: "Description limit (characters)" },
    preview: { fa: "پیش‌نمایش (برآورد)", en: "Preview (estimate)" },
    shown: { fa: "متن نمایش‌داده‌شده", en: "Text as shown" },
    characters: { fa: "نویسه", en: "characters" },
    cutOff: { fa: "بخش بریده‌شده:", en: "Cut off:" },
    fits: { fa: "جا می‌شود", en: "Fits" },
    tooLong: { fa: "بریده می‌شود", en: "Cut" },
    placeholderTitle: { fa: "عنوان صفحه", en: "Page title" },
    placeholderDescription: {
        fa: "توضیح صفحه در نتایج جستجو",
        en: "Page description in search results",
    },
} as const satisfies Record<string, LocalizedText>;

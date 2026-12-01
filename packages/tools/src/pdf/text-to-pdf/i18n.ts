import type { LocalizedText } from "@handyweb/core";

export const strings = {
    text: { fa: "متن", en: "Text" },
    placeholder: {
        fa: "متن خود را اینجا بنویسید یا بچسبانید…",
        en: "Write or paste your text here…",
    },
    orFile: { fa: "یا یک فایل متنی (TXT) بدهید", en: "Or give a text file (TXT)" },
    fileLoaded: { fa: "فایل خوانده شد", en: "File loaded" },
    pageSize: { fa: "اندازهٔ برگه", en: "Page size" },
    a4: { fa: "A4", en: "A4" },
    letter: { fa: "Letter", en: "Letter" },
    fontSize: { fa: "اندازهٔ قلم", en: "Font size" },
    small: { fa: "کوچک", en: "Small" },
    medium: { fa: "میانه", en: "Medium" },
    large: { fa: "بزرگ", en: "Large" },
    chars: { fa: "نویسه", en: "characters" },
    apply: { fa: "ساخت PDF", en: "Make PDF" },
    result: { fa: "PDF ساخته‌شده", en: "PDF made" },
    pages: { fa: "برگه", en: "pages" },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۲ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (2 MB).",
    },
    note: {
        fa: "متن به شکل تصویر روی برگه‌ها کشیده می‌شود تا حروف فارسی درست به هم بچسبند. به همین دلیل متن PDF انتخاب‌شدنی و جستجوپذیر نیست. جهت هر بند خودکار تشخیص داده می‌شود.",
        en: "The text is drawn on the pages as pictures, so Persian letters join correctly. For that reason the text in the PDF cannot be selected or searched. The direction of each paragraph is found automatically.",
    },
} as const satisfies Record<string, LocalizedText>;

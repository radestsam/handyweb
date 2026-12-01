import type { LocalizedText } from "@handyweb/core";

export const strings = {
    code: { fa: "کد", en: "Code" },
    theme: { fa: "پوسته", en: "Theme" },
    dark: { fa: "تیره", en: "Dark" },
    light: { fa: "روشن", en: "Light" },
    padding: { fa: "حاشیه", en: "Padding" },
    fontSize: { fa: "اندازه قلم", en: "Font size" },
    background: { fa: "رنگ پس‌زمینه", en: "Background" },
    custom: { fa: "رنگ دلخواه", en: "Custom color" },
    lineNumbers: { fa: "شماره خط", en: "Line numbers" },
    frame: { fa: "قاب پنجره", en: "Window frame" },
    title: { fa: "نام فایل", en: "File name" },
    preview: { fa: "پیش‌نمایش تصویر کد", en: "Preview of the code image" },
    download: { fa: "دانلود PNG", en: "Download PNG" },
    tooLong: { fa: "تنها ۳۰۰ خط نخست", en: "first 300 lines only" },
} as const satisfies Record<string, LocalizedText>;

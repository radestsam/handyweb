import type { LocalizedText } from "@handyweb/core";

export const strings = {
    title: { fa: "عنوان", en: "Title" },
    subtitle: { fa: "زیرعنوان", en: "Subtitle" },
    brand: { fa: "نام سایت", en: "Site name" },
    size: { fa: "اندازه", en: "Size" },
    style: { fa: "قالب", en: "Style" },
    solid: { fa: "ساده", en: "Solid" },
    gradient: { fa: "گرادیان", en: "Gradient" },
    stripe: { fa: "نوار کناری", en: "Side stripe" },
    background: { fa: "رنگ پس‌زمینه", en: "Background color" },
    background2: { fa: "رنگ دوم (گرادیان)", en: "Second color (gradient)" },
    text: { fa: "رنگ متن", en: "Text color" },
    accent: { fa: "رنگ تأکید", en: "Accent color" },
    palettes: { fa: "رنگ‌های آماده", en: "Palettes" },
    preview: { fa: "پیش‌نمایش تصویر", en: "Image preview" },
    download: { fa: "دانلود PNG", en: "Download PNG" },
    og: { fa: "۱۲۰۰×۶۳۰ (Open Graph)", en: "1200×630 (Open Graph)" },
    twitter: { fa: "۱۲۰۰×۶۷۵ (توییتر ۱۶:۹)", en: "1200×675 (Twitter 16:9)" },
    square: { fa: "۱۲۰۰×۱۲۰۰ (مربع)", en: "1200×1200 (square)" },
    lowContrast: {
        fa: "خوانایی کم است: نسبت کنتراست متن و پس‌زمینه کمتر از ۴٫۵ است.",
        en: "Low readability: the contrast ratio of the text and the background is below 4.5.",
    },
    cut: {
        fa: "عنوان بلند است و بریده شد. آن را کوتاه کنید.",
        en: "The title is long, so it was cut. Shorten it.",
    },
    needTitle: { fa: "عنوان را بنویسید.", en: "Type the title." },
} as const satisfies Record<string, LocalizedText>;

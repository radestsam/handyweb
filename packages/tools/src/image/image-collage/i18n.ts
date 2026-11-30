import type { LocalizedText } from "@handyweb/core";

export const strings = {
    hint: {
        fa: "تا ۳۶ تصویر PNG، JPEG، WebP یا GIF",
        en: "Up to 36 PNG, JPEG, WebP, or GIF images",
    },
    earlier: { fa: "جابه‌جایی به پیش", en: "Move earlier" },
    later: { fa: "جابه‌جایی به پس", en: "Move later" },
    remove: { fa: "حذف", en: "Remove" },
    columns: { fa: "ستون‌ها", en: "Columns" },
    ratio: { fa: "نسبت هر خانه", en: "Cell ratio" },
    gap: { fa: "فاصله (پیکسل)", en: "Gap (px)" },
    width: { fa: "پهنای تصویر (پیکسل)", en: "Image width (px)" },
    fit: { fa: "جای‌گیری", en: "Fit" },
    cover: { fa: "پر کردن (برش)", en: "Fill (crop)" },
    contain: { fa: "جا دادن کامل", en: "Fit whole" },
    background: { fa: "رنگ پس‌زمینه", en: "Background" },
    make: { fa: "ساخت کلاژ", en: "Make the collage" },
} as const satisfies Record<string, LocalizedText>;

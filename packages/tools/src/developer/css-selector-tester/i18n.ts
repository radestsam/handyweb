import type { LocalizedText } from "@handyweb/core";

export const strings = {
    selector: { fa: "گزینشگر CSS", en: "CSS selector" },
    specificity: { fa: "ویژگی (specificity)", en: "Specificity" },
    specificityNote: {
        fa: "(شناسه‌ها، کلاس‌ها و ویژگی‌ها و شبه‌کلاس‌ها، نام عنصرها و شبه‌عنصرها). عدد بزرگ‌تر در جای نخست برنده است.",
        en: "(IDs, classes and attributes and pseudo-classes, element names and pseudo-elements). The larger number in the first place that differs wins.",
    },
    matches: { fa: "عنصرهای یافته", en: "Matching elements" },
    shown: { fa: "نمایش", en: "showing" },
    none: { fa: "هیچ عنصری یافت نشد.", en: "No element found." },
    note: {
        fa: "HTML در یک سند جدا و بی‌اثر خوانده می‌شود: اسکریپت‌ها اجرا نمی‌شوند و هیچ تصویر یا فایلی بارگیری نمی‌شود.",
        en: "The HTML is read into a separate, inert document: scripts do not run, and no image or file is loaded.",
    },
} as const satisfies Record<string, LocalizedText>;

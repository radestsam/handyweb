import type { Locale, LocalizedText } from "@handyweb/core";
import type { WidthMode } from "./logic";

export const strings = {
    mode: { fa: "تبدیل به", en: "Convert to" },
} as const satisfies Record<string, LocalizedText>;

export const modeLabels: Record<WidthMode, LocalizedText> = {
    half: { fa: "نیم‌عرض (متن معمولی)", en: "Half-Width (Normal Text)" },
    full: { fa: "تمام‌عرض", en: "Full-Width" },
};

export function changedText(count: number, locale: Locale): string {
    if (locale === "fa") return `${count.toLocaleString("fa-IR")} نویسه تغییر کرد.`;
    return `${count.toLocaleString("en")} ${count === 1 ? "character" : "characters"} changed.`;
}

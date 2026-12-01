import type { LocalizedText } from "@handyweb/core";
import type { Language } from "./logic";

export const strings = {
    language: { fa: "زبان", en: "Language" },
    rootName: { fa: "نام نوع اصلی", en: "Root type name" },
    inputLabel: { fa: "ورودی: نمونه JSON", en: "Input: JSON sample" },
    note: {
        fa: "نوع‌ها از همین یک نمونه حدس زده می‌شوند. فیلدی که در برخی شیءهای آرایه نیست، اختیاری است.",
        en: "The types come from this one sample only. A field that some objects of an array do not have is optional.",
    },
} as const satisfies Record<string, LocalizedText>;

export const languageLabels: Record<Language, string> = {
    typescript: "TypeScript",
    go: "Go",
    python: "Python",
};

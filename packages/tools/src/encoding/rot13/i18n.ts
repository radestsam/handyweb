import type { LocalizedText } from "@handyweb/core";
import type { RotMode } from "./logic";

export const strings = {
    mode: { fa: "روش", en: "Method" },
    note: {
        fa: "این رمزنگاری نیست. هر کسی می‌تواند متن را با همین ابزار برگرداند.",
        en: "This is not encryption. Anyone can turn the text back with the same tool.",
    },
} as const satisfies Record<string, LocalizedText>;

export const modeLabels: Record<RotMode, LocalizedText> = {
    rot13: { fa: "ROT13 (حروف انگلیسی)", en: "ROT13 (letters)" },
    rot47: { fa: "ROT47 (حروف، عددها و نشانه‌ها)", en: "ROT47 (letters, digits, and symbols)" },
};

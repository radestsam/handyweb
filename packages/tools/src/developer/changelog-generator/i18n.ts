import type { LocalizedText } from "@handyweb/core";

export const strings = {
    version: { fa: "نسخه", en: "Version" },
    date: { fa: "تاریخ (میلادی)", en: "Date" },
    today: { fa: "امروز", en: "Today" },
    style: { fa: "شیوه", en: "Style" },
    all: {
        fa: "فهرست کردن docs، chore، ci، test و build هم",
        en: "Also list docs, chore, ci, test, and build",
    },
    log: {
        fa: "ورودی: پیام‌های کامیت (هر خط یکی)",
        en: "Input: commit subjects (one on each line)",
    },
    hint: {
        fa: "فهرست کامیت‌های میان دو نسخه را با این فرمان بگیرید:",
        en: "Get the commits between two versions with this command:",
    },
} as const satisfies Record<string, LocalizedText>;

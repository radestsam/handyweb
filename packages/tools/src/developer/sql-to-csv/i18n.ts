import type { LocalizedText } from "@handyweb/core";

export const strings = {
    backslash: { fa: "\\ در رشته‌ها گریز است (MySQL)", en: "\\ escapes in strings (MySQL)" },
    nullText: { fa: "NULL به شکل متن NULL", en: "Write NULL as the text NULL" },
    table: { fa: "جدول", en: "Table" },
    rows: { fa: "سطر", en: "rows" },
    noInserts: {
        fa: "دستور INSERT با VALUES یافت نشد.",
        en: "No INSERT statement with VALUES was found.",
    },
    note: {
        fa: "تنها دستورهای INSERT … VALUES خوانده می‌شوند و هیچ SQL اجرا نمی‌شود. مقدارهایی مانند NOW() همان‌گونه به متن می‌آیند.",
        en: "Only INSERT … VALUES statements are read, and no SQL runs. Values such as NOW() are kept as text.",
    },
} as const satisfies Record<string, LocalizedText>;

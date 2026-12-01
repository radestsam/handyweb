import type { LocalizedText } from "@handyweb/core";

export const strings = {
    direction: { fa: "سو", en: "Direction" },
    xmlToCsv: { fa: "XML به CSV", en: "XML to CSV" },
    csvToXml: { fa: "CSV به XML", en: "CSV to XML" },
    root: { fa: "نام عنصر ریشه", en: "Root element" },
    row: { fa: "نام عنصر سطر", en: "Row element" },
    flattened: {
        fa: "برخی خانه‌ها عنصرهای تودرتو داشتند. تنها متن آن‌ها در CSV آمده و ساختارشان از دست رفته است.",
        en: "Some cells held nested elements. Only their text is in the CSV, and their structure is lost.",
    },
    xmlRules: {
        fa: "فرزند پرتکرار ریشه سطر می‌شود. هر ویژگی (@id) و هر عنصر فرزند یک ستون می‌شود. فرزندان تکراری با «; » کنار هم می‌آیند.",
        en: "The most common child of the root becomes a row. Each attribute (@id) and each child element becomes a column. Repeated children are joined with “; ”.",
    },
    csvRules: {
        fa: "سطر نخست نام ستون‌هاست. نام‌های نامعتبر XML با _ درست می‌شوند و نام‌های تکراری شماره می‌گیرند.",
        en: "The first row holds the column names. Invalid XML names get _, and repeated names get a number.",
    },
} as const satisfies Record<string, LocalizedText>;

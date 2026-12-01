import type { LocalizedText } from "@handyweb/core";

export const strings = {
    kind: { fa: "نوع نمودار", en: "Chart type" },
    bar: { fa: "میله‌ای", en: "Bar" },
    line: { fa: "خطی", en: "Line" },
    pie: { fa: "دایره‌ای", en: "Pie" },
    background: { fa: "پس‌زمینه", en: "Background" },
    white: { fa: "سفید", en: "White" },
    dark: { fa: "تیره", en: "Dark" },
    title: { fa: "عنوان نمودار", en: "Chart title" },
    chart: { fa: "نمودار", en: "Chart" },
    download: { fa: "دانلود PNG", en: "Download PNG" },
    note: {
        fa: "ستون نخست برچسب‌هاست و هر ستون عددی یک سری. تا ۵۰۰ سطر.",
        en: "The first column holds the labels, and each number column is one series. Up to 500 rows.",
    },
    pieNote: {
        fa: "نمودار دایره‌ای تنها ستون عددی نخست را نشان می‌دهد. مقدارهای منفی صفر به شمار می‌آیند.",
        en: "The pie chart shows the first number column only. Negative values count as zero.",
    },
} as const satisfies Record<string, LocalizedText>;

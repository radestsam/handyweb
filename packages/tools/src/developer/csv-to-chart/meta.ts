import type { ToolDefinition } from "@handyweb/core";

export const csvToChartMeta: ToolDefinition = {
    id: "csv-to-chart",
    slug: "csv-to-chart",
    aliases: ["chart-maker", "csv-chart", "bar-chart-maker", "pie-chart-maker"],
    category: "developer",
    alsoIn: ["image"],
    related: ["json-csv"],
    tags: ["csv", "chart", "graph", "png"],
    title: { fa: "ساخت نمودار از CSV", en: "CSV to Chart" },
    seoTitle: {
        fa: "ساخت نمودار از CSV و اکسل",
        en: "CSV to Chart: Make Bar, Line, and Pie Charts",
    },
    description: {
        fa: "داده CSV یا اکسل را بچسبانید و نمودار میله‌ای، خطی یا دایره‌ای بسازید و PNG آن را دانلود کنید. عددهای فارسی هم خوانده می‌شوند.",
        en: "Paste CSV or Excel data, make a bar, line, or pie chart, and download it as a PNG. Persian digits work too.",
    },
    keywords: {
        fa: ["ساخت نمودار آنلاین", "نمودار از اکسل", "نمودار میله‌ای", "نمودار دایره‌ای"],
        en: [
            "csv to chart",
            "chart maker online",
            "bar chart maker",
            "pie chart maker",
            "line graph maker",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["image", "file"],
    limits: { maxInputBytes: 2_000_000 },
    limitations: {
        fa: "تا ۵۰۰ سطر و ۸ رنگ. خانه‌های خالی یا متنی در ستون عددی صفر به شمار می‌آیند. نمودار تصویر است و تعاملی نیست.",
        en: "Up to 500 rows and 8 colors. Empty or text cells in a number column count as zero. The chart is an image, not an interactive chart.",
    },
    guide: {
        steps: [
            {
                fa: "CSV را بچسبانید: ستون نخست برچسب و ستون‌های دیگر عدد.",
                en: "Paste the CSV: labels in the first column, numbers in the others.",
            },
            {
                fa: "نوع نمودار، عنوان و پس‌زمینه را برگزینید.",
                en: "Choose the chart type, the title, and the background.",
            },
            { fa: "PNG را دانلود کنید.", en: "Download the PNG." },
        ],
        faq: [
            {
                question: { fa: "داده من بارگذاری می‌شود؟", en: "Is my data uploaded?" },
                answer: {
                    fa: "نه. نمودار با canvas در مرورگر شما کشیده می‌شود.",
                    en: "No. The chart is drawn with a canvas in your browser.",
                },
            },
        ],
    },
    example: "month,sales,cost\nJan,120,80\nFeb,150,95\nMar,90,70",
};

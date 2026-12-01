import type { ToolDefinition } from "@handyweb/core";

export const csvTransposerMeta: ToolDefinition = {
    id: "csv-transposer",
    slug: "csv-transposer",
    aliases: ["transpose-csv", "csv-rows-to-columns", "csv-columns-to-rows"],
    category: "developer",
    alsoIn: [],
    related: ["json-csv"],
    tags: ["csv", "transpose", "table"],
    title: { fa: "جابه‌جایی سطر و ستون CSV", en: "CSV Transposer" },
    seoTitle: {
        fa: "جابه‌جایی سطر و ستون CSV آنلاین",
        en: "CSV Transposer: Swap Rows and Columns Online",
    },
    description: {
        fa: "سطرهای جدول CSV را به ستون و ستون‌ها را به سطر تبدیل کنید؛ همان کار Transpose در اکسل، بدون اکسل و بی‌بارگذاری.",
        en: "Turn the rows of a CSV table into columns and the columns into rows, like Transpose in Excel, without Excel and without uploading.",
    },
    keywords: {
        fa: ["جابه‌جایی سطر و ستون", "ترانهاده جدول", "transpose csv", "تبدیل سطر به ستون اکسل"],
        en: [
            "transpose csv",
            "csv transposer",
            "swap rows and columns",
            "convert rows to columns",
            "transpose table online",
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
    outputKinds: ["text"],
    limits: { maxInputBytes: 10_000_000 },
    limitations: {
        fa: "سطرهای کوتاه‌تر با خانه خالی پر می‌شوند. جداکننده خودکار شناخته می‌شود.",
        en: "Short rows are filled with empty cells. The tool finds the delimiter by itself.",
    },
    guide: {
        steps: [
            { fa: "CSV را بچسبانید.", en: "Paste the CSV." },
            {
                fa: "در صورت نیاز جداکننده خروجی را برگزینید.",
                en: "Choose the output delimiter if necessary.",
            },
            { fa: "جدول جابه‌جاشده را کپی کنید.", en: "Copy the transposed table." },
        ],
        faq: [
            {
                question: { fa: "ترانهاده چیست؟", en: "What does transpose mean?" },
                answer: {
                    fa: "خانه سطر ۲ و ستون ۳ به سطر ۳ و ستون ۲ می‌رود. پس سرستون‌ها ستون نخست می‌شوند.",
                    en: "The cell in row 2, column 3 moves to row 3, column 2. So the header row becomes the first column.",
                },
            },
            {
                question: {
                    fa: "داده من به جایی فرستاده می‌شود؟",
                    en: "Is my data sent anywhere?",
                },
                answer: {
                    fa: "نه. جدول در مرورگر شما جابه‌جا می‌شود.",
                    en: "No. The table is transposed in your browser.",
                },
            },
        ],
    },
    example: "name,city,age\nSara,Tehran,31\nAli,Shiraz,27",
};

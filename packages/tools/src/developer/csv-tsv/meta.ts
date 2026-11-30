import type { ToolDefinition } from "@handyweb/core";

export const csvTsvMeta: ToolDefinition = {
    id: "csv-tsv",
    slug: "csv-tsv",
    aliases: ["csv-to-tsv", "tsv-to-csv", "tab-separated-converter"],
    category: "developer",
    alsoIn: [],
    related: ["json-csv"],
    tags: ["csv", "tsv", "convert", "table"],
    title: { fa: "تبدیل CSV به TSV", en: "CSV to TSV Converter" },
    seoTitle: {
        fa: "تبدیل CSV به TSV و TSV به CSV آنلاین",
        en: "CSV to TSV Converter (and TSV to CSV)",
    },
    description: {
        fa: "CSV را به TSV (جداشده با تب) یا برعکس تبدیل کنید. خانه‌هایی که ویرگول یا گیومه دارند درست می‌مانند و خروجی TSV را می‌توانید مستقیم در اکسل بچسبانید.",
        en: "Convert CSV to TSV (tab-separated) or back. Cells with commas or quotes stay intact, and you can paste the TSV straight into Excel or Google Sheets.",
    },
    keywords: {
        fa: ["تبدیل csv به tsv", "تبدیل tsv به csv", "فایل جداشده با تب"],
        en: [
            "csv to tsv",
            "tsv to csv",
            "convert csv to tab delimited",
            "tab separated values converter",
        ],
    },
    presets: [
        {
            id: "tsv-to-csv",
            title: { fa: "تبدیل TSV به CSV", en: "TSV to CSV Converter" },
            keywords: { fa: ["tsv به csv"], en: ["tsv to csv"] },
            options: { direction: "tsv-to-csv" },
        },
    ],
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
        fa: "TSV استاندارد گیومه ندارد. اگر خانه‌ای تب یا خط تازه داشته باشد، یا گیومه می‌گیرد (مانند Excel)، یا در حالت بی‌گیومه آن نویسه‌ها فاصله می‌شوند.",
        en: "Plain TSV has no quotes. A cell with a tab or a line break is quoted (as Excel does), or in the no-quotes mode those characters become spaces.",
    },
    guide: {
        steps: [
            { fa: "سو را برگزینید.", en: "Choose the direction." },
            { fa: "CSV یا TSV را بچسبانید.", en: "Paste the CSV or the TSV." },
            { fa: "خروجی را کپی کنید.", en: "Copy the output." },
        ],
        faq: [
            {
                question: { fa: "TSV به چه کار می‌آید؟", en: "What is TSV good for?" },
                answer: {
                    fa: "صفحه‌گسترده‌ها متن جداشده با تب را مستقیم در خانه‌ها می‌چسبانند، و ویرگول درون داده دیگر مشکلی نمی‌سازد.",
                    en: "Spreadsheets paste tab-separated text directly into cells, and commas inside the data are no longer a problem.",
                },
            },
        ],
    },
    example: 'name,city\nSara,"Tehran, Iran"\nAli,Shiraz',
};

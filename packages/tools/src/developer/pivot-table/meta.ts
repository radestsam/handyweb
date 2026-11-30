import type { ToolDefinition } from "@handyweb/core";

export const pivotTableMeta: ToolDefinition = {
    id: "pivot-table",
    slug: "pivot-table",
    aliases: ["pivot-table-generator", "csv-pivot", "group-by-csv"],
    category: "developer",
    alsoIn: [],
    related: ["json-csv"],
    tags: ["csv", "pivot", "group", "sum", "report"],
    title: { fa: "جدول محوری (Pivot)", en: "Pivot Table Generator" },
    seoTitle: {
        fa: "جدول محوری (Pivot) آنلاین از CSV",
        en: "Pivot Table Generator for CSV Online",
    },
    description: {
        fa: "داده CSV را بر اساس یک یا دو ستون گروه‌بندی کنید و جمع، تعداد، میانگین، کمینه یا بیشینه هر گروه را با جمع کل ببینید؛ مثل Pivot Table اکسل.",
        en: "Group CSV data by one or two columns and see the sum, count, average, minimum, or maximum of each group with totals, like an Excel pivot table.",
    },
    keywords: {
        fa: ["جدول محوری", "pivot table", "گروه‌بندی داده csv", "جمع گروهی"],
        en: [
            "pivot table generator",
            "csv pivot table",
            "pivot table online",
            "group by and sum csv",
        ],
    },
    presets: [],
    execution: "worker",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["structured", "text"],
    limits: { maxInputBytes: 50_000_000 },
    limitations: {
        fa: "یک ستون مقدار و یک محاسبه در هر بار. خانه‌های غیرعددی کنار گذاشته و شمرده می‌شوند. ۵۰۰ سطر نخست نمایش داده می‌شود؛ CSV کپی‌شده همه را دارد.",
        en: "One value column and one calculation at a time. Non-number cells are left out and counted. The first 500 rows are shown; the copied CSV has all of them.",
    },
    guide: {
        steps: [
            { fa: "CSV را بچسبانید.", en: "Paste the CSV." },
            {
                fa: "ستون سطر، ستون ستون، مقدار و محاسبه را برگزینید.",
                en: "Choose the row column, the column column, the value, and the calculation.",
            },
            {
                fa: "جدول را بخوانید یا CSV آن را کپی کنید.",
                en: "Read the table, or copy it as CSV.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "جمع کل میانگین چگونه حساب می‌شود؟",
                    en: "How is the total of an average computed?",
                },
                answer: {
                    fa: "از همه سطرهای خام، نه از میانگین گروه‌ها. پس جمع کل، میانگین واقعی همه داده است.",
                    en: "From all the raw rows, not from the group averages. So the total is the true average of all the data.",
                },
            },
        ],
    },
    example: "city,product,amount\nTehran,Pen,10\nTehran,Book,30\nShiraz,Pen,5",
};

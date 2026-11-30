import type { ToolDefinition } from "@handyweb/core";

export const mockDataGeneratorMeta: ToolDefinition = {
    id: "mock-data-generator",
    slug: "mock-data-generator",
    aliases: ["fake-data-generator", "test-data-generator", "dummy-data", "random-data-generator"],
    category: "developer",
    alsoIn: [],
    related: ["uuid-generator", "lorem-ipsum", "json-csv"],
    tags: ["mock", "fake", "test", "data", "json", "csv", "sql"],
    title: { fa: "ساخت داده تستی", en: "Mock Data Generator" },
    seoTitle: {
        fa: "ساخت داده تستی فارسی و انگلیسی",
        en: "Mock Data Generator: Fake JSON, CSV, and SQL",
    },
    description: {
        fa: "داده ساختگی فارسی یا انگلیسی بسازید (نام، ایمیل، تلفن، شهر، تاریخ و عدد) و آن را به شکل JSON، CSV یا دستور INSERT در SQL بگیرید. رایگان و بی‌ثبت‌نام.",
        en: "Create fake Persian or English test data (names, emails, phone numbers, cities, dates, and numbers) as JSON, CSV, or SQL INSERT statements. Free, no sign-up.",
    },
    keywords: {
        fa: [
            "ساخت داده تستی",
            "داده فیک فارسی",
            "تولید داده ساختگی",
            "داده نمونه برای دیتابیس",
            "اسم فارسی تصادفی",
        ],
        en: [
            "mock data generator",
            "fake data generator",
            "random test data",
            "fake json data",
            "dummy data for sql",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["structured"],
    outputKinds: ["text", "file"],
    limitations: {
        fa: "تا ۱۰٬۰۰۰ سطر. داده از فهرست‌های کوتاه نام و شهر ساخته می‌شود، پس تکرار دارد. شماره‌های فارسی با ۰۹۰۰ آغاز می‌شوند که پیش‌شماره همراه نیست. این داده برای رمز یا توکن مناسب نیست.",
        en: "Up to 10,000 rows. The data comes from short lists of names and cities, so values repeat. Persian phone numbers start with 0900, which is not a mobile prefix. Do not use this data for passwords or tokens.",
    },
    guide: {
        steps: [
            {
                fa: "فیلدها و نوع هر یک را برگزینید.",
                en: "Choose the fields and the type of each one.",
            },
            {
                fa: "زبان داده و شمار سطرها را برگزینید.",
                en: "Choose the data language and the number of rows.",
            },
            {
                fa: "فرمت را برگزینید و خروجی را کپی یا دانلود کنید.",
                en: "Choose the format, and copy or download the output.",
            },
        ],
        faq: [
            {
                question: { fa: "بذر (seed) چیست؟", en: "What is the seed?" },
                answer: {
                    fa: "عددی که داده از آن ساخته می‌شود. با همان بذر و همان فیلدها، همیشه همان داده ساخته می‌شود. «داده تازه» بذر دیگری برمی‌گزیند.",
                    en: "The number that the data comes from. The same seed and fields always make the same data. “New data” picks another seed.",
                },
            },
            {
                question: { fa: "آیا این داده‌ها واقعی‌اند؟", en: "Is this real data?" },
                answer: {
                    fa: "نه. نام‌ها از فهرست نام‌های رایج به‌طور تصادفی کنار هم گذاشته می‌شوند و به هیچ کس اشاره ندارند.",
                    en: "No. Names from lists of common names are put together at random, and they do not refer to anyone.",
                },
            },
        ],
    },
    example: "5",
};

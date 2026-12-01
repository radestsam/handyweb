import type { ToolDefinition } from "@handyweb/core";

export const jsonPathTesterMeta: ToolDefinition = {
    id: "jsonpath-tester",
    slug: "jsonpath-tester",
    aliases: ["jsonpath", "json-path", "jsonpath-evaluator", "json-query"],
    category: "developer",
    alsoIn: [],
    related: ["json-formatter", "json-diff", "regex-tester"],
    tags: ["json", "jsonpath", "query", "test"],
    title: { fa: "آزمون JSONPath", en: "JSONPath Tester" },
    seoTitle: {
        fa: "آزمون JSONPath آنلاین و جستجو در JSON",
        en: "JSONPath Tester Online (RFC 9535)",
    },
    description: {
        fa: "عبارت JSONPath را روی JSON خود امتحان کنید و نتیجه و مسیر هر گره را فوری ببینید. فیلتر، برش آرایه و جستجوی عمیق (..) پشتیبانی می‌شود.",
        en: "Try a JSONPath expression on your JSON and see the results and the path of each match right away. Supports filters, array slices, and deep search (..).",
    },
    keywords: {
        fa: ["تست jsonpath", "jsonpath آنلاین", "جستجو در json", "فیلتر json", "کوئری json"],
        en: [
            "jsonpath tester",
            "jsonpath online",
            "jsonpath evaluator",
            "json query tool",
            "jsonpath filter example",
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
    limits: { maxInputBytes: 5_000_000 },
    limitations: {
        fa: "نگارش RFC 9535 پشتیبانی می‌شود. نگارش‌های قدیمی‌تر مانند عبارت‌های جاوااسکریپت در فیلتر (?(@.a.length)) کار نمی‌کنند. match() و search() از RegExp مرورگر کمک می‌گیرند. یک پرس‌وجو تا ۱۰٬۰۰۰ گره برمی‌گرداند.",
        en: "The RFC 9535 syntax works. Older forms such as JavaScript in filters (?(@.a.length)) do not. match() and search() use the regular expressions of the browser. One query returns up to 10,000 nodes.",
    },
    guide: {
        steps: [
            { fa: "JSON را بچسبانید.", en: "Paste the JSON." },
            {
                fa: "پرس‌وجو را بنویسید یا از نمونه‌ها برگزینید.",
                en: "Type the query, or choose one of the examples.",
            },
            {
                fa: "مقدارها یا مسیرهای یافته را کپی کنید.",
                en: "Copy the values or the paths of the matches.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "فیلتر چگونه نوشته می‌شود؟",
                    en: "How do I write a filter?",
                },
                answer: {
                    fa: "با ?، و @ برای گره کنونی: $.items[?@.price < 10 && @.stock > 0]. پرانتز دور فیلتر اختیاری است.",
                    en: "Use ?, and @ for the current node: $.items[?@.price < 10 && @.stock > 0]. Parentheses around the filter are optional.",
                },
            },
            {
                question: {
                    fa: "مسیرها به چه شکلی نوشته می‌شوند؟",
                    en: "What form do the paths have?",
                },
                answer: {
                    fa: "به شکل مسیر یکسان‌شده RFC 9535، مانند $['store']['book'][0]، که برای هر گره تنها یک شکل دارد.",
                    en: "They are RFC 9535 normalized paths, such as $['store']['book'][0], which have one form for each node.",
                },
            },
        ],
    },
    example: '{"items":[{"name":"Pen","price":2},{"name":"Book","price":12}]}',
};

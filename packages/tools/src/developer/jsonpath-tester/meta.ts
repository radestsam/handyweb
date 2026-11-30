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
        fa: "آزمون JSONPath و جستجو در JSON",
        en: "JSONPath Tester and Evaluator (RFC 9535)",
    },
    description: {
        fa: "یک پرس‌وجوی JSONPath را روی JSON خود اجرا کنید و مقدارها و مسیر گره‌های یافته را ببینید. با فیلتر، برش و جستجوی ژرف.",
        en: "Run a JSONPath query on your JSON and see the values and the paths of the matching nodes. Filters, slices, and descendant search work.",
    },
    keywords: {
        fa: ["jsonpath", "آزمون jsonpath", "جستجو در json", "فیلتر json"],
        en: [
            "jsonpath tester",
            "jsonpath evaluator",
            "jsonpath online",
            "json query",
            "json filter",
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

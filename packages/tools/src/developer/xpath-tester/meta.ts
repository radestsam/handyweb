import type { ToolDefinition } from "@handyweb/core";

export const xpathTesterMeta: ToolDefinition = {
    id: "xpath-tester",
    slug: "xpath-tester",
    aliases: ["xpath", "xpath-evaluator", "xpath-online"],
    category: "developer",
    alsoIn: [],
    related: ["xml-formatter"],
    tags: ["xpath", "xml", "query", "test"],
    title: { fa: "آزمون XPath", en: "XPath Tester" },
    seoTitle: {
        fa: "آزمون XPath آنلاین روی XML",
        en: "XPath Tester: Test XPath Expressions Online",
    },
    description: {
        fa: "عبارت XPath را روی XML امتحان کنید و گره‌های پیدا شده را با مسیرشان ببینید. توابعی مثل count() و sum() و فضای نام‌ها هم پشتیبانی می‌شوند.",
        en: "Test an XPath expression on XML and see the matching nodes with their paths. Functions like count() and sum() and namespaces are supported.",
    },
    keywords: {
        fa: ["تست xpath", "xpath آنلاین", "جستجو در xml"],
        en: [
            "xpath tester",
            "xpath online",
            "test xpath expression",
            "xpath evaluator",
            "xml xpath query",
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
    outputKinds: ["structured"],
    limits: { maxInputBytes: 5_000_000 },
    limitations: {
        fa: "تنها XPath 1.0، چون مرورگرها XPath 2 و 3 ندارند. تا ۱٬۰۰۰ گره نشان داده می‌شود.",
        en: "XPath 1.0 only, because browsers have no XPath 2 or 3. Up to 1,000 nodes are shown.",
    },
    guide: {
        steps: [
            { fa: "XML را بچسبانید.", en: "Paste the XML." },
            { fa: "عبارت XPath را بنویسید.", en: "Type the XPath expression." },
            {
                fa: "گره‌ها یا نتیجه را بخوانید و کپی کنید.",
                en: "Read and copy the nodes or the result.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا //item هیچ چیز نمی‌یابد؟",
                    en: "Why does //item find nothing?",
                },
                answer: {
                    fa: "اگر سند xmlns پیش‌فرض دارد، همه نام‌ها در آن فضای نام‌اند. با پیشوند بنویسید: //d:item.",
                    en: "If the document has a default xmlns, every name is in that namespace. Write it with the prefix: //d:item.",
                },
            },
        ],
    },
    example: '<library><book lang="fa"><title>Shahnameh</title></book></library>',
};

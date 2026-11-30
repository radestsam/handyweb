import type { ToolDefinition } from "@handyweb/core";

export const jsonTreeViewerMeta: ToolDefinition = {
    id: "json-tree-viewer",
    slug: "json-tree-viewer",
    aliases: ["json-viewer", "json-tree", "json-explorer"],
    category: "developer",
    alsoIn: [],
    related: ["json-formatter", "json-diff", "json-schema-validator"],
    tags: ["json", "tree", "viewer", "path"],
    title: { fa: "نمایش درختی JSON", en: "JSON Tree Viewer" },
    seoTitle: {
        fa: "نمایش درختی JSON آنلاین با مسیر هر کلید",
        en: "JSON Tree Viewer Online with Path Copy",
    },
    description: {
        fa: "JSON را به شکل درختی باز و بسته کنید تا ساختارش را راحت بخوانید، و با یک کلیک مسیر JSONPath یا جاوااسکریپت هر کلید را کپی کنید.",
        en: "View JSON as a collapsible tree that is easy to read, and copy the JSONPath or JavaScript path of any key with one click.",
    },
    keywords: {
        fa: [
            "نمایش درختی json",
            "json viewer آنلاین",
            "مشاهده فایل json",
            "پیدا کردن مسیر json",
            "jsonpath",
        ],
        en: [
            "json tree viewer",
            "json viewer online",
            "json explorer",
            "json path finder",
            "view json as tree",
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
    limits: { maxInputBytes: 10_000_000 },
    limitations: {
        fa: "هر گره در آغاز ۲۰۰ فرزند را نشان می‌دهد و بقیه با «نمایش بیشتر» می‌آیند. عددهای بزرگ‌تر از ۲ به توان ۵۳ گرد نمایش داده می‌شوند.",
        en: "Each node shows 200 children at first; “Show more” shows the rest. Numbers larger than 2 to the 53rd are shown rounded.",
    },
    guide: {
        steps: [
            { fa: "JSON را بچسبانید.", en: "Paste the JSON." },
            { fa: "گره‌ها را باز یا بسته کنید.", en: "Open or close the nodes." },
            {
                fa: "روی نام یک گره بزنید و مسیر آن را کپی کنید.",
                en: "Select the name of a node, and copy its path.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "مسیر JSONPath به چه کار می‌آید؟",
                    en: "What is the JSONPath for?",
                },
                answer: {
                    fa: "با آن در ابزارهایی مانند jq، Postman یا آزمون‌های API به یک مقدار اشاره می‌کنید. مسیر جاوااسکریپت را می‌توانید مستقیم در کد بنویسید.",
                    en: "Tools such as jq, Postman, and API tests use it to point to one value. You can put the JavaScript path directly in code.",
                },
            },
            {
                question: {
                    fa: "JSON من به جایی فرستاده می‌شود؟",
                    en: "Is my JSON sent anywhere?",
                },
                answer: {
                    fa: "نه. درخت در مرورگر شما ساخته می‌شود.",
                    en: "No. The tree is made in your browser.",
                },
            },
        ],
    },
    example: '{"user":{"name":"Sara","roles":["admin","editor"]},"active":true,"score":12.5}',
};

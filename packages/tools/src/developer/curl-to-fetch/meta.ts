import type { ToolDefinition } from "@handyweb/core";

export const curlToFetchMeta: ToolDefinition = {
    id: "curl-to-fetch",
    slug: "curl-to-fetch",
    aliases: ["curl-converter", "curl-to-javascript", "curl-to-python", "curl-to-requests"],
    category: "developer",
    alsoIn: ["network"],
    related: ["url-parser", "http-header-parser", "json-formatter"],
    tags: ["curl", "fetch", "python", "http", "convert"],
    title: { fa: "تبدیل curl به fetch", en: "cURL to Fetch Converter" },
    seoTitle: {
        fa: "تبدیل curl به fetch جاوااسکریپت و پایتون",
        en: "cURL to Fetch Converter: JavaScript and Python",
    },
    description: {
        fa: "فرمان curl را بچسبانید و کد آماده fetch جاوااسکریپت یا requests پایتون بگیرید؛ با هدرها، بدنه JSON، فرم و Basic Auth. هیچ درخواستی فرستاده نمی‌شود.",
        en: "Paste a curl command and get ready JavaScript fetch or Python requests code, with headers, JSON body, forms, and basic auth. No request is ever sent.",
    },
    keywords: {
        fa: [
            "تبدیل curl به fetch",
            "تبدیل curl به پایتون",
            "تبدیل curl به جاوااسکریپت",
            "curl به requests",
        ],
        en: [
            "curl to fetch",
            "curl to javascript",
            "curl to python requests",
            "curl converter",
            "convert curl to code",
        ],
    },
    presets: [
        {
            id: "python",
            title: { fa: "تبدیل curl به پایتون", en: "cURL to Python Requests" },
            keywords: { fa: ["curl به پایتون"], en: ["curl to python requests"] },
            options: { target: "python" },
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
    limits: { maxInputBytes: 1_000_000 },
    limitations: {
        fa: "ابزار درخواست را نمی‌فرستد. نگارش bash خوانده می‌شود، نه نگارش cmd ویندوز (^). گزینه‌هایی مانند -k، -L و پراکسی در کد نمی‌آیند و فهرست می‌شوند.",
        en: "The tool does not send the request. It reads bash syntax, not Windows cmd syntax (^). Options such as -k, -L, and proxies are not in the code, and the tool lists them.",
    },
    guide: {
        steps: [
            {
                fa: "فرمان curl را بچسبانید. در DevTools مرورگر، روی یک درخواست بزنید و Copy as cURL (bash) را برگزینید.",
                en: "Paste the curl command. In the browser DevTools, open the menu of a request and choose Copy as cURL (bash).",
            },
            { fa: "زبان خروجی را برگزینید.", en: "Choose the output language." },
            {
                fa: "کد را کپی کنید و یادداشت‌ها را بخوانید.",
                en: "Copy the code, and read the notes.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "درخواست من فرستاده می‌شود؟",
                    en: "Is my request sent?",
                },
                answer: {
                    fa: "نه. ابزار تنها فرمان را می‌خواند و کد می‌نویسد. توکن‌ها و گذرواژه‌ها در مرورگر شما می‌مانند.",
                    en: "No. The tool only reads the command and writes code. Tokens and passwords stay in your browser.",
                },
            },
        ],
    },
    example:
        "curl 'https://api.example.com/users' -H 'Content-Type: application/json' -d '{\"name\":\"Sara\"}'",
};

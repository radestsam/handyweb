import type { ToolDefinition } from "@handyweb/core";

export const curlBuilderMeta: ToolDefinition = {
    id: "curl-builder",
    slug: "curl-builder",
    aliases: ["curl-generator", "curl-command-builder", "make-curl-command"],
    category: "developer",
    alsoIn: ["network"],
    related: ["url-parser", "http-header-parser", "http-status"],
    tags: ["curl", "http", "api", "command"],
    title: { fa: "ساخت فرمان curl", en: "cURL Command Builder" },
    seoTitle: {
        fa: "ساخت فرمان curl برای درخواست HTTP",
        en: "cURL Command Builder for HTTP Requests",
    },
    description: {
        fa: "روش، نشانی، پارامترها، سرآیندها، بدنه و احراز هویت را بنویسید و یک فرمان curl آماده با نقل‌قول درست بگیرید.",
        en: "Fill in the method, URL, parameters, headers, body, and authentication, and get a ready curl command with correct quoting.",
    },
    keywords: {
        fa: ["ساخت فرمان curl", "curl", "درخواست http", "تست api"],
        en: ["curl builder", "curl command generator", "build curl command", "curl post json"],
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
    limitations: {
        fa: "ابزار درخواست را نمی‌فرستد. فرمان برای پوسته‌های POSIX (bash و zsh) است. فرم چندبخشی مقدار را متن می‌فرستد، نه فایل.",
        en: "The tool does not send the request. The command is for POSIX shells (bash and zsh). The multipart form sends values as text, not as files.",
    },
    guide: {
        steps: [
            { fa: "روش و نشانی را بنویسید.", en: "Type the method and the URL." },
            {
                fa: "پارامترها، سرآیندها، بدنه و احراز هویت را بیفزایید.",
                en: "Add the parameters, headers, body, and authentication.",
            },
            {
                fa: "فرمان را کپی و در ترمینال اجرا کنید.",
                en: "Copy the command, and run it in a terminal.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا برخی مقدارها درون ' هستند؟",
                    en: "Why are some values in single quotes?",
                },
                answer: {
                    fa: "پوسته فاصله، $ و نویسه‌های ویژه را تفسیر می‌کند. گیومه تکی مقدار را همان‌گونه که هست نگه می‌دارد.",
                    en: "The shell reads spaces, $, and other special characters. Single quotes keep the value as it is.",
                },
            },
            {
                question: { fa: "توکن من جایی ذخیره می‌شود؟", en: "Is my token stored anywhere?" },
                answer: {
                    fa: "نه. همه چیز در همین صفحه می‌ماند و با بستن آن پاک می‌شود.",
                    en: "No. Everything stays on this page, and it is gone when you close it.",
                },
            },
        ],
    },
    example: "https://api.example.com/users",
};

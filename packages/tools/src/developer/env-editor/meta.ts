import type { ToolDefinition } from "@handyweb/core";

export const envEditorMeta: ToolDefinition = {
    id: "env-editor",
    slug: "env-editor",
    aliases: ["dotenv-editor", "env-file-validator", "env-to-json", "env-example-generator"],
    category: "developer",
    alsoIn: [],
    related: ["json-formatter", "yaml-formatter"],
    tags: ["env", "dotenv", "config", "secrets"],
    title: { fa: "ویرایشگر فایل .env", en: ".env File Editor" },
    seoTitle: {
        fa: "ویرایشگر فایل .env و ساخت .env.example",
        en: ".env File Editor and .env.example Generator",
    },
    description: {
        fa: "فایل .env را بچسبانید تا خطاها و کلیدهای تکراری را ببینید، رمزها پنهان بمانند و یک .env.example امن یا JSON بگیرید. چیزی ذخیره یا فرستاده نمی‌شود.",
        en: "Paste a .env file to spot errors and duplicate keys, keep secrets hidden, and get a safe .env.example or JSON. Nothing is stored or sent.",
    },
    keywords: {
        fa: ["فایل env", "ساخت env example", "تبدیل env به json", "بررسی فایل dotenv"],
        en: [
            ".env file editor",
            "env example generator",
            "dotenv validator",
            "env to json",
            "check .env file",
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
    limits: { maxInputBytes: 1_000_000 },
    limitations: {
        fa: "متغیرها جایگزین نمی‌شوند (${VAR} همان‌گونه می‌ماند). پنهان کردن مقدار تنها بر پایه نام کلید است، پس هر رازی را پیدا نمی‌کند.",
        en: "Variables are not expanded (${VAR} stays as it is). Values are hidden by their key names only, so the tool does not find every secret.",
    },
    guide: {
        steps: [
            { fa: "فایل .env را بچسبانید.", en: "Paste the .env file." },
            { fa: "مشکل‌ها و متغیرها را بخوانید.", en: "Read the problems and the variables." },
            {
                fa: "خروجی را برگزینید و کپی کنید. .env.example بی‌مقدار است و برای مخزن کد امن است.",
                en: "Choose the output, and copy it. The .env.example has no values, so it is safe for a code repository.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "رازهای من ذخیره یا فرستاده می‌شوند؟",
                    en: "Are my secrets stored or sent?",
                },
                answer: {
                    fa: "نه. فایل تنها در این صفحه خوانده می‌شود و هیچ چیز ذخیره یا فرستاده نمی‌شود. با بستن صفحه همه چیز پاک می‌شود.",
                    en: "No. The file is read on this page only, and nothing is stored or sent. Everything is gone when you close the page.",
                },
            },
        ],
    },
    example: "APP_NAME=HandyWeb\nPORT=8080\nAPI_TOKEN=abc123",
};

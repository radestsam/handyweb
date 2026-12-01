import type { LocalizedText } from "@handyweb/core";

export const strings = {
    target: { fa: "خروجی", en: "Output" },
    fetch: { fa: "JavaScript (fetch)", en: "JavaScript (fetch)" },
    python: { fa: "Python (requests)", en: "Python (requests)" },
    inputLabel: { fa: "ورودی: فرمان curl", en: "Input: curl command" },
    placeholder: {
        fa: "curl 'https://api.example.com' -H 'Accept: application/json'",
        en: "curl 'https://api.example.com' -H 'Accept: application/json'",
    },
    notes: { fa: "یادداشت‌ها", en: "Notes" },
    ignored: {
        fa: "این گزینه‌ها در کد نیامده‌اند:",
        en: "These options are not in the code:",
    },
    files: {
        fa: "curl این فایل‌ها را می‌خواند. در کد، فایل را خودتان بدهید:",
        en: "curl reads these files. Give the file yourself in the code:",
    },
    cookie: {
        fa: 'مرورگر سرآیند Cookie را در fetch نمی‌فرستد. در مرورگر از credentials: "include" کمک بگیرید، یا کد را در Node.js اجرا کنید.',
        en: 'Browsers do not send a Cookie header from fetch. In a browser, use credentials: "include", or run the code in Node.js.',
    },
    secret: {
        fa: "فرمان شما گذرواژه یا توکن دارد. پیش از همرسانی کد، آن را بردارید.",
        en: "Your command holds a password or a token. Remove it before you share the code.",
    },
} as const satisfies Record<string, LocalizedText>;

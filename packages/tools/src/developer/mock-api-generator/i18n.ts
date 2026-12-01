import type { LocalizedText } from "@handyweb/core";

export const strings = {
    routes: { fa: "مسیرها", en: "Routes" },
    route: { fa: "مسیر", en: "Route" },
    method: { fa: "روش", en: "Method" },
    path: { fa: "مسیر", en: "Path" },
    status: { fa: "کد وضعیت", en: "Status code" },
    delay: { fa: "درنگ (میلی‌ثانیه)", en: "Delay (ms)" },
    body: { fa: "بدنه پاسخ (JSON)", en: "Response body (JSON)" },
    remove: { fa: "حذف", en: "Remove" },
    addRoute: { fa: "افزودن مسیر", en: "Add route" },
    columns: {
        fa: "ستون‌ها: روش، مسیر (با :id برای پارامتر)، کد وضعیت، درنگ به میلی‌ثانیه.",
        en: "Columns: method, path (with :id for a parameter), status code, and delay in milliseconds.",
    },
    target: { fa: "خروجی", en: "Output" },
    download: { fa: "دانلود", en: "Download" },
    mswNote: {
        fa: "handlers.js را در setupWorker یا setupServer از بسته msw (نسخه ۲) به کار ببرید.",
        en: "Use handlers.js with setupWorker or setupServer from the msw package (version 2).",
    },
    jsonServerNote: {
        fa: "هر مسیر GET بی‌پارامتر یک منبع می‌شود. اجرا: npx json-server db.json",
        en: "Each GET route without parameters becomes one resource. Run: npx json-server db.json",
    },
} as const satisfies Record<string, LocalizedText>;

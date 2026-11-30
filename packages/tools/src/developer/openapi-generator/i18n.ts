import type { LocalizedText } from "@handyweb/core";

export const strings = {
    title: { fa: "نام API", en: "API title" },
    version: { fa: "نسخه", en: "Version" },
    server: { fa: "نشانی سرور", en: "Server URL" },
    description: { fa: "توضیح", en: "Description" },
    endpoints: { fa: "مسیرها (Endpoints)", en: "Endpoints" },
    endpoint: { fa: "مسیر", en: "Endpoint" },
    method: { fa: "روش", en: "Method" },
    path: { fa: "مسیر", en: "Path" },
    summary: { fa: "خلاصه", en: "Summary" },
    tag: { fa: "برچسب (tag)", en: "Tag" },
    request: { fa: "نمونه JSON درخواست", en: "Request JSON sample" },
    response: { fa: "نمونه JSON پاسخ", en: "Response JSON sample" },
    remove: { fa: "حذف", en: "Remove" },
    addEndpoint: { fa: "افزودن مسیر", en: "Add endpoint" },
    format: { fa: "فرمت", en: "Format" },
    needTitle: { fa: "نام API را بنویسید.", en: "Type the API title." },
    note: {
        fa: "طرح‌ها (schema) از نمونه‌ها ساخته می‌شوند. پارامترهای مسیر مانند {id} خودکار افزوده می‌شوند.",
        en: "The schemas come from the samples. Path parameters such as {id} are added automatically.",
    },
} as const satisfies Record<string, LocalizedText>;

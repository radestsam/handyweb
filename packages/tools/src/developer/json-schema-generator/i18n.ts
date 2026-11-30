import type { LocalizedText } from "@handyweb/core";

export const strings = {
    draft: { fa: "نسخه JSON Schema", en: "JSON Schema draft" },
    formats: {
        fa: "تشخیص فرمت رشته‌ها (تاریخ، ایمیل، URL)",
        en: "Detect string formats (date, email, URL)",
    },
    strict: { fa: "فیلد اضافه پذیرفته نشود", en: "Reject extra fields" },
    inputLabel: { fa: "ورودی: نمونه JSON", en: "Input: JSON sample" },
    outputLabel: { fa: "خروجی: JSON Schema", en: "Output: JSON Schema" },
    note: {
        fa: "این Schema تنها از همین یک نمونه ساخته شده است. پیش از کاربرد، آن را بخوانید و بازه‌ها، enumها و الگوها را خودتان بیفزایید.",
        en: "This schema comes from this one sample only. Read it before you use it, and add ranges, enums, and patterns yourself.",
    },
} as const satisfies Record<string, LocalizedText>;

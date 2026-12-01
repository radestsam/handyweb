import type { LocalizedText } from "@handyweb/core";
import type { IssueKind } from "./logic";

export const strings = {
    inputLabel: { fa: "ورودی: فایل .env", en: "Input: .env file" },
    issues: { fa: "مشکل‌ها", en: "Problems" },
    line: { fa: "خط", en: "Line" },
    variables: { fa: "متغیرها", en: "Variables" },
    secretCount: { fa: "پنهان", en: "hidden" },
    reveal: { fa: "نمایش مقدارهای پنهان", en: "Show hidden values" },
    hidden: { fa: "مقدار پنهان", en: "Hidden value" },
    key: { fa: "کلید", en: "Key" },
    value: { fa: "مقدار", en: "Value" },
    output: { fa: "خروجی", en: "Output" },
    formatted: { fa: ".env مرتب‌شده", en: "Clean .env" },
    sort: { fa: "مرتب‌سازی کلیدها", en: "Sort keys" },
    dedupe: {
        fa: "حذف کلیدهای تکراری (آخری می‌ماند)",
        en: "Remove duplicate keys (the last stays)",
    },
    outputSecrets: {
        fa: "این خروجی مقدارهای پنهان را دارد. پیش از همرسانی آن را بخوانید.",
        en: "This output holds the hidden values. Read it before you share it.",
    },
} as const satisfies Record<string, LocalizedText>;

export const issueLabels: Record<IssueKind, LocalizedText> = {
    "invalid-key": {
        fa: "نام کلید باید با حرف یا _ آغاز شود و تنها حرف لاتین، رقم و _ داشته باشد.",
        en: "A key must start with a letter or _, and hold only Latin letters, digits, and _.",
    },
    duplicate: {
        fa: "این کلید پیش‌تر آمده است. ابزارها در این باره یکسان رفتار نمی‌کنند.",
        en: "This key is already set above. Tools do not agree on which value wins.",
    },
    "no-equals": { fa: "خط = ندارد و خوانده نمی‌شود.", en: "The line has no = and is not read." },
    "unclosed-quote": {
        fa: "گیومه مقدار بسته نشده است.",
        en: "The quote of the value is not closed.",
    },
    empty: { fa: "مقدار خالی است.", en: "The value is empty." },
    spaces: {
        fa: "مقدار بی‌گیومه فاصله دارد. برای پوسته‌ها آن را درون گیومه بگذارید.",
        en: "The value has spaces but no quotes. Put it in quotes for shells.",
    },
};

import type { LocalizedText } from "@handyweb/core";

export const strings = {
    inputLabel: {
        fa: "ورودی: سند OpenAPI (JSON یا YAML)",
        en: "Input: OpenAPI document (JSON or YAML)",
    },
    untitled: { fa: "بی‌نام", en: "Untitled" },
    operations: { fa: "عملیات", en: "operations" },
    schemas: { fa: "طرح", en: "schemas" },
    filter: { fa: "پالایش مسیرها", en: "Filter the operations" },
    noMatch: { fa: "هیچ عملیاتی یافت نشد.", en: "No operation found." },
    untagged: { fa: "بی‌برچسب", en: "Untagged" },
    deprecated: { fa: "منسوخ", en: "deprecated" },
    parameters: { fa: "پارامترها", en: "Parameters" },
    name: { fa: "نام", en: "Name" },
    in: { fa: "جا", en: "In" },
    type: { fa: "نوع", en: "Type" },
    description: { fa: "توضیح", en: "Description" },
    requestBody: { fa: "بدنه درخواست", en: "Request body" },
    responses: { fa: "پاسخ‌ها", en: "Responses" },
} as const satisfies Record<string, LocalizedText>;

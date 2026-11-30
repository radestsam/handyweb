import type { LocalizedText } from "@handyweb/core";

export const strings = {
    expression: { fa: "عبارت XPath", en: "XPath expression" },
    prefix: { fa: "پیشوند فضای نام پیش‌فرض", en: "Default namespace prefix" },
    nodes: { fa: "گره‌ها", en: "Nodes" },
    number: { fa: "نتیجه: عدد", en: "Result: number" },
    string: { fa: "نتیجه: رشته", en: "Result: string" },
    boolean: { fa: "نتیجه: بولی", en: "Result: boolean" },
    none: { fa: "هیچ گرهی یافت نشد.", en: "No node found." },
    note: {
        fa: "XPath 1.0 با موتور خود مرورگر. اگر سند فضای نام پیش‌فرض دارد، نام‌ها را با پیشوند بنویسید، مانند //d:item.",
        en: "XPath 1.0 with the browser's own engine. If the document has a default namespace, write names with the prefix, as in //d:item.",
    },
} as const satisfies Record<string, LocalizedText>;

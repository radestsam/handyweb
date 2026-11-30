import type { LocalizedText } from "@handyweb/core";

export const strings = {
    query: { fa: "پرس‌وجوی JSONPath", en: "JSONPath query" },
    inputLabel: { fa: "ورودی: JSON", en: "Input: JSON" },
    show: { fa: "نمایش", en: "Show" },
    values: { fa: "مقدارها", en: "Values" },
    paths: { fa: "مسیرها", en: "Paths" },
    matches: { fa: "گره یافت شد", en: "matches" },
    noMatch: { fa: "هیچ گرهی با این پرس‌وجو جور نیست.", en: "No node matches this query." },
    examples: { fa: "نمونه‌ها", en: "Examples" },
} as const satisfies Record<string, LocalizedText>;

/** Short queries that show the syntax. Each one runs on the current JSON when chosen. */
export const examples: ReadonlyArray<{ query: string; label: LocalizedText }> = [
    { query: "$..*", label: { fa: "همه گره‌ها", en: "Every node" } },
    { query: "$.*", label: { fa: "فرزندان ریشه", en: "Children of the root" } },
    { query: "$..name", label: { fa: "هر name در هر ژرفا", en: "Every name, at any depth" } },
    { query: "$[0:2]", label: { fa: "دو عضو نخست آرایه", en: "The first two items" } },
    { query: "$[-1]", label: { fa: "عضو پایانی آرایه", en: "The last item" } },
    {
        query: "$[?@.price < 10]",
        label: { fa: "عضوهایی که price آن‌ها کمتر از ۱۰ است", en: "Items with price below 10" },
    },
    {
        query: "$[?match(@.email, '.*@example\\\\.com')]",
        label: { fa: "عضوهایی که email آن‌ها جور است", en: "Items whose email matches" },
    },
];

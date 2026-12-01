import type { LocalizedText } from "@handyweb/core";
import type { JsonKind } from "./logic";

export const strings = {
    inputLabel: { fa: "ورودی: JSON", en: "Input: JSON" },
    tree: { fa: "درخت", en: "Tree" },
    expandAll: { fa: "باز کردن همه", en: "Expand all" },
    collapseAll: { fa: "بستن همه", en: "Collapse all" },
    copyPath: { fa: "کپی مسیر", en: "Copy path" },
    copied: { fa: "کپی شد", en: "Copied" },
    selected: { fa: "مسیر برگزیده", en: "Selected path" },
    selectHint: {
        fa: "روی نام یک گره بزنید تا مسیر آن را ببینید.",
        en: "Select the name of a node to see its path.",
    },
    showMore: { fa: "نمایش بیشتر", en: "Show more" },
    nodes: { fa: "گره", en: "nodes" },
    depth: { fa: "ژرفا", en: "depth" },
    items: { fa: "عضو", en: "items" },
    keys: { fa: "کلید", en: "keys" },
    tooMany: {
        fa: "این JSON بیش از ۵۰٬۰۰۰ گره دارد، پس «باز کردن همه» تنها سه لایه نخست را باز می‌کند.",
        en: "This JSON has more than 50,000 nodes, so “Expand all” opens the first three levels only.",
    },
} as const satisfies Record<string, LocalizedText>;

export const kindLabels: Record<JsonKind, LocalizedText> = {
    object: { fa: "شیء", en: "object" },
    array: { fa: "آرایه", en: "array" },
    string: { fa: "رشته", en: "string" },
    number: { fa: "عدد", en: "number" },
    boolean: { fa: "بولی", en: "boolean" },
    null: { fa: "تهی", en: "null" },
};

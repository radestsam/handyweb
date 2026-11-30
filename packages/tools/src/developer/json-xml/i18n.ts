import type { LocalizedText } from "@handyweb/core";

export const strings = {
    direction: { fa: "سو", en: "Direction" },
    jsonToXml: { fa: "JSON به XML", en: "JSON to XML" },
    xmlToJson: { fa: "XML به JSON", en: "XML to JSON" },
    types: { fa: "خواندن عدد و true/false", en: "Read numbers and true/false" },
    swap: { fa: "جابه‌جایی ورودی و خروجی", en: "Swap input and output" },
    mapping: {
        fa: 'ویژگی‌ها با @ (مانند "@id") و متن کنار فرزندان با "#text" نوشته می‌شوند. عنصرهای تکراری آرایه می‌شوند.',
        en: 'Attributes use @ (as in "@id"), and text next to child elements uses "#text". Repeated elements become arrays.',
    },
} as const satisfies Record<string, LocalizedText>;

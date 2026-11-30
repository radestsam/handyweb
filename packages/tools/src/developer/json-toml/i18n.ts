import type { LocalizedText } from "@handyweb/core";

export const strings = {
    direction: { fa: "سو", en: "Direction" },
    tomlToJson: { fa: "TOML به JSON", en: "TOML to JSON" },
    jsonToToml: { fa: "JSON به TOML", en: "JSON to TOML" },
    swap: { fa: "جابه‌جایی ورودی و خروجی", en: "Swap input and output" },
    mapping: {
        fa: "تاریخ‌ها و زمان‌های TOML در JSON رشته می‌شوند. TOML مقدار null ندارد.",
        en: "TOML dates and times become strings in JSON. TOML has no null value.",
    },
} as const satisfies Record<string, LocalizedText>;

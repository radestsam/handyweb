import type { LocalizedText } from "@handyweb/core";
import type { PresetId, Warning } from "./logic";

export const strings = {
    agents: { fa: "خزنده‌ها (هر خط یکی)", en: "Crawlers (one on each line)" },
    allow: { fa: "مسیرهای مجاز (Allow)", en: "Allowed paths (Allow)" },
    disallow: { fa: "مسیرهای مسدود (Disallow)", en: "Blocked paths (Disallow)" },
    crawlDelay: { fa: "Crawl-delay (ثانیه)", en: "Crawl-delay (seconds)" },
    group: { fa: "گروه", en: "Group" },
    addGroup: { fa: "افزودن گروه", en: "Add a group" },
    removeGroup: { fa: "حذف گروه", en: "Remove the group" },
    sitemaps: { fa: "نشانی نقشه سایت (هر خط یکی)", en: "Sitemap URLs (one on each line)" },
    presets: { fa: "پیش‌تنظیم", en: "Preset" },
    output: { fa: "robots.txt", en: "robots.txt" },
    empty: { fa: "یک گروه با نام خزنده بسازید.", en: "Add a group with a crawler name." },
} as const satisfies Record<string, LocalizedText>;

export const presetLabels: Record<PresetId, LocalizedText> = {
    "allow-all": { fa: "اجازه به همه", en: "Allow all" },
    "block-all": { fa: "مسدود کردن همه", en: "Block all" },
    "block-ai": { fa: "مسدود کردن خزنده‌های هوش مصنوعی", en: "Block AI crawlers" },
};

export const warningLabels: Record<Warning, LocalizedText> = {
    "no-agent": { fa: "هر گروه به نام خزنده نیاز دارد.", en: "Each group needs a crawler name." },
    "bad-path": {
        fa: "هر مسیر باید با / یا * شروع شود.",
        en: "Each path must start with / or *.",
    },
    "bad-delay": {
        fa: "Crawl-delay باید عدد باشد.",
        en: "Crawl-delay must be a number.",
    },
    "delay-ignored": {
        fa: "گوگل مقدار Crawl-delay را نادیده می‌گیرد.",
        en: "Google ignores Crawl-delay.",
    },
    "blocks-all": {
        fa: "این قانون همه خزنده‌ها را از کل سایت دور می‌کند.",
        en: "This rule blocks every crawler from the whole site.",
    },
    "sitemap-relative": {
        fa: "نشانی نقشه سایت باید کامل باشد و با http یا https شروع شود.",
        en: "A sitemap URL must be a full URL that starts with http or https.",
    },
};

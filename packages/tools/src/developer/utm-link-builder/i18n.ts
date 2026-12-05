import type { LocalizedText } from "@handyweb/core";
import type { Warning } from "./logic";

export const strings = {
    url: { fa: "نشانی صفحه مقصد", en: "Landing page URL" },
    source: {
        fa: "منبع (utm_source) مثل newsletter",
        en: "Source (utm_source), such as newsletter",
    },
    medium: { fa: "رسانه (utm_medium) مثل email", en: "Medium (utm_medium), such as email" },
    campaign: { fa: "کمپین (utm_campaign)", en: "Campaign (utm_campaign)" },
    id: { fa: "شناسه کمپین (utm_id)", en: "Campaign ID (utm_id)" },
    term: { fa: "کلمه کلیدی (utm_term)", en: "Term (utm_term)" },
    content: { fa: "محتوا (utm_content)", en: "Content (utm_content)" },
    lowercase: { fa: "تبدیل همه مقدارها به حروف کوچک", en: "Convert every value to lowercase" },
    output: { fa: "لینک کمپین", en: "Campaign link" },
    needUrl: { fa: "نشانی صفحه را بنویسید.", en: "Type the URL of the page." },
} as const satisfies Record<string, LocalizedText>;

export const warningLabels: Record<Warning, LocalizedText> = {
    "bad-url": {
        fa: "نشانی خوانده نشد. فقط http و https پذیرفته می‌شود.",
        en: "The URL could not be read. Only http and https are accepted.",
    },
    "no-source": { fa: "utm_source لازم است.", en: "utm_source is needed." },
    "no-medium": { fa: "utm_medium لازم است.", en: "utm_medium is needed." },
    "no-campaign": { fa: "utm_campaign لازم است.", en: "utm_campaign is needed." },
    "mixed-case": {
        fa: "حرف بزرگ دارید. ابزارهای تحلیل «Email» و «email» را دو مقدار می‌دانند.",
        en: "A value has capital letters. Analytics tools count “Email” and “email” as two values.",
    },
    replaced: {
        fa: "نشانی از قبل پارامتر utm داشت و جایگزین شد.",
        en: "The URL already had utm parameters. They were replaced.",
    },
    "has-space": {
        fa: "فاصله در مقدار به %20 تبدیل شد. بهتر است از _ یا - استفاده کنید.",
        en: "A space in a value became %20. Use _ or - instead.",
    },
};

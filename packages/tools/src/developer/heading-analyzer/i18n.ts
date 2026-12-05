import type { LocalizedText } from "@handyweb/core";
import type { IssueCode } from "./logic";

export const strings = {
    input: { fa: "کد HTML", en: "HTML code" },
    inputPlaceholder: { fa: "کد HTML را اینجا بچسبانید", en: "Paste the HTML here" },
    outline: { fa: "ساختار سرتیترها", en: "Heading outline" },
    issues: { fa: "هشدارها", en: "Warnings" },
    noIssues: { fa: "مشکلی پیدا نشد.", en: "No problems found." },
    counts: { fa: "تعداد در هر سطح", en: "Count on each level" },
    heading: { fa: "سرتیتر", en: "Heading" },
} as const satisfies Record<string, LocalizedText>;

export const issueLabels: Record<IssueCode, LocalizedText> = {
    "no-headings": { fa: "سرتیتری پیدا نشد.", en: "No headings were found." },
    "no-h1": { fa: "صفحه h1 ندارد.", en: "The page has no h1." },
    "multiple-h1": { fa: "صفحه بیش از یک h1 دارد.", en: "The page has more than one h1." },
    "first-not-h1": {
        fa: "اولین سرتیتر h1 نیست.",
        en: "The first heading is not an h1.",
    },
    "skipped-level": {
        fa: "سطح سرتیتر یک پله یا بیشتر پریده است.",
        en: "The heading level skips one step or more.",
    },
    empty: { fa: "سرتیتر خالی است.", en: "The heading is empty." },
    duplicate: {
        fa: "سرتیتر با همان سطح و همان متن تکرار شده است.",
        en: "The heading repeats the text of an earlier heading of the same level.",
    },
    long: {
        fa: "سرتیتر از ۷۰ نویسه بلندتر است.",
        en: "The heading is longer than 70 characters.",
    },
};

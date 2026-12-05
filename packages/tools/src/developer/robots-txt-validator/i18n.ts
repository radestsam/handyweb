import type { LocalizedText } from "@handyweb/core";
import type { IssueCode } from "./logic";

export const strings = {
    input: { fa: "متن robots.txt", en: "robots.txt text" },
    inputPlaceholder: {
        fa: "متن robots.txt را اینجا بچسبانید",
        en: "Paste the robots.txt text here",
    },
    agent: { fa: "نام خزنده", en: "Crawler name" },
    paths: { fa: "مسیرها (هر خط یکی)", en: "Paths (one on each line)" },
    report: { fa: "گزارش (قابل کپی)", en: "Report (copyable)" },
    issues: { fa: "مشکل‌ها", en: "Problems" },
    noIssues: { fa: "مشکلی پیدا نشد.", en: "No problems found." },
    line: { fa: "خط", en: "line" },
    results: { fa: "نتیجه آزمون", en: "Test results" },
    path: { fa: "مسیر", en: "Path" },
    result: { fa: "نتیجه", en: "Result" },
    rule: { fa: "قانون", en: "Rule" },
    allowed: { fa: "مجاز", en: "Allowed" },
    blocked: { fa: "مسدود", en: "Blocked" },
    noRule: { fa: "بدون قانون مرتبط", en: "No matching rule" },
    group: { fa: "گروه", en: "Group" },
    noGroup: { fa: "گروهی برای این خزنده نیست", en: "No group for this crawler" },
    summary: { fa: "گروه", en: "groups" },
    sitemaps: { fa: "نقشه سایت", en: "sitemaps" },
} as const satisfies Record<string, LocalizedText>;

export const issueLabels: Record<IssueCode, LocalizedText> = {
    empty: { fa: "فایل خالی است.", en: "The file is empty." },
    "too-large": {
        fa: "فایل بیش از ۵۰۰ کیلوبایت است و گوگل بقیه را نمی‌خواند.",
        en: "The file is larger than 500 KiB, and Google ignores the rest.",
    },
    "missing-colon": {
        fa: "این خط دو نقطه (:) ندارد.",
        en: "This line has no colon (:).",
    },
    "unknown-directive": {
        fa: "دستور ناشناخته است.",
        en: "The directive is not known.",
    },
    "rule-before-agent": {
        fa: "قانون پیش از هر User-agent آمده و نادیده گرفته می‌شود.",
        en: "A rule comes before any User-agent line, so it is ignored.",
    },
    "bad-path": {
        fa: "مسیر باید با / یا * شروع شود.",
        en: "The path must start with / or *.",
    },
    "bad-delay": { fa: "Crawl-delay باید عدد باشد.", en: "Crawl-delay must be a number." },
    "sitemap-relative": {
        fa: "نشانی نقشه سایت باید کامل باشد.",
        en: "A sitemap URL must be a full URL.",
    },
    "agent-empty": { fa: "نام User-agent خالی است.", en: "The User-agent name is empty." },
};

import type { LocalizedText } from "@handyweb/core";
import type { CommitType, Warning } from "./logic";

export const strings = {
    type: { fa: "نوع", en: "Type" },
    scope: { fa: "دامنه (اختیاری)", en: "Scope (optional)" },
    subject: { fa: "خلاصه", en: "Subject" },
    headerLength: { fa: "طول خط نخست", en: "First line length" },
    body: { fa: "شرح (اختیاری)", en: "Body (optional)" },
    bodyHint: {
        fa: "چرا این تغییر لازم بود و چه چیزی را عوض می‌کند؟",
        en: "Why was this change needed, and what does it change?",
    },
    wrap: { fa: "شکستن شرح در ۷۲ نویسه", en: "Wrap the body at 72 characters" },
    breaking: { fa: "تغییر ناسازگار (breaking change)", en: "Breaking change" },
    breakingText: { fa: "چه چیزی ناسازگار می‌شود؟", en: "What breaks?" },
    closes: { fa: "شماره issueهایی که بسته می‌شوند", en: "Issues that this closes" },
    message: { fa: "پیام کامیت", en: "Commit message" },
    command: { fa: "فرمان git", en: "git command" },
    needSubject: { fa: "خلاصه را بنویسید.", en: "Type the subject." },
} as const satisfies Record<string, LocalizedText>;

export const typeLabels: Record<CommitType, LocalizedText> = {
    feat: { fa: "قابلیت تازه", en: "a new feature" },
    fix: { fa: "رفع خطا", en: "a bug fix" },
    docs: { fa: "مستندات", en: "documentation" },
    style: { fa: "قالب‌بندی، بی‌تغییر رفتار", en: "formatting, no behavior change" },
    refactor: { fa: "بازنویسی بی‌تغییر رفتار", en: "code change, no behavior change" },
    perf: { fa: "کارایی", en: "performance" },
    test: { fa: "آزمون‌ها", en: "tests" },
    build: { fa: "ساخت و وابستگی‌ها", en: "build and dependencies" },
    ci: { fa: "CI", en: "CI" },
    chore: { fa: "کارهای دیگر", en: "other work" },
    revert: { fa: "برگرداندن کامیت", en: "revert a commit" },
};

export const warningLabels: Record<Warning, LocalizedText> = {
    "subject-empty": { fa: "خلاصه خالی است.", en: "The subject is empty." },
    "subject-long": {
        fa: "خط نخست بیش از ۷۲ نویسه است. بیشتر ابزارها آن را کوتاه نشان می‌دهند.",
        en: "The first line is longer than 72 characters. Most tools cut it short.",
    },
    "subject-period": {
        fa: "خلاصه را با نقطه پایان ندهید.",
        en: "Do not end the subject with a period.",
    },
    "subject-capital": {
        fa: "در Conventional Commits خلاصه معمولا با حرف کوچک آغاز می‌شود.",
        en: "In Conventional Commits, the subject usually starts with a lowercase letter.",
    },
    "scope-space": { fa: "دامنه نباید فاصله داشته باشد.", en: "The scope must not hold spaces." },
    "body-long-line": {
        fa: "برخی خط‌های شرح بیش از ۷۲ نویسه‌اند.",
        en: "Some lines of the body are longer than 72 characters.",
    },
};

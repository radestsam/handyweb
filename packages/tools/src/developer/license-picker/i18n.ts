import type { LocalizedText } from "@handyweb/core";
import type { Answers } from "./logic";

export const strings = {
    notAdvice: {
        fa: "این ابزار راهنمای کلی است و مشاوره حقوقی نیست. پیش از انتخاب، متن کامل مجوز را بخوانید.",
        en: "This tool is a general guide, not legal advice. Read the full license text before you choose.",
    },
    any: { fa: "فرقی نمی‌کند", en: "Either" },
    yes: { fa: "بله", en: "Yes" },
    no: { fa: "نه", en: "No" },
    matches: { fa: "مجوزهای جور", en: "Licenses that fit" },
    none: { fa: "هیچ مجوزی با این پاسخ‌ها جور نیست.", en: "No license fits these answers." },
    permissive: { fa: "آزاد (permissive)", en: "permissive" },
    weakCopyleft: { fa: "کپی‌لفت ضعیف", en: "weak copyleft" },
    strongCopyleft: { fa: "کپی‌لفت قوی", en: "strong copyleft" },
    patents: { fa: "مجوز پتنت", en: "patent grant" },
    network: { fa: "شامل سرویس شبکه", en: "covers network use" },
    notice: { fa: "نگه داشتن نام", en: "keep the notice" },
    noNotice: { fa: "بی‌نیاز به نام", en: "no notice needed" },
    stateChanges: { fa: "اعلام تغییرها", en: "state changes" },
    licenseFile: { fa: "فایل LICENSE", en: "LICENSE file" },
    year: { fa: "سال", en: "Year" },
    holder: { fa: "دارنده حق نشر", en: "Copyright holder" },
    needHolder: { fa: "نام دارنده حق نشر را بنویسید.", en: "Type the copyright holder." },
    longText: {
        fa: "متن این مجوز بلند است و نام دارنده را درون خود ندارد. متن رسمی را از اینجا بردارید:",
        en: "This license text is long and has no holder line to fill in. Take the official text from:",
    },
} as const satisfies Record<string, LocalizedText>;

export const questions: Record<keyof Answers, LocalizedText> = {
    shareChanges: {
        fa: "کسی که کد را تغییر می‌دهد و پخش می‌کند، باید تغییرها را باز منتشر کند؟",
        en: "Must people who change and share the code publish their changes?",
    },
    network: {
        fa: "این قاعده برای اجرای کد به شکل سرویس شبکه (SaaS) هم باشد؟",
        en: "Should that rule also apply when the code runs as a network service (SaaS)?",
    },
    patents: { fa: "مجوز روشن پتنت لازم است؟", en: "Do you want an explicit patent grant?" },
    attribution: { fa: "نسخه‌ها باید نام شما را نگه دارند؟", en: "Must copies keep your name?" },
};

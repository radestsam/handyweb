import type { LocalizedText } from "@handyweb/core";
import type { Template } from "./templates";

export const strings = {
    search: { fa: "جستجوی زبان، ابزار یا سیستم", en: "Search languages, tools, or systems" },
    chosen: { fa: "برگزیده", en: "Chosen" },
    none: { fa: "هنوز چیزی برنگزیده‌اید.", en: "Nothing is chosen yet." },
    clearAll: { fa: "پاک کردن گزینش", en: "Clear the choice" },
    custom: { fa: "الگوهای خودتان (هر خط یک الگو)", en: "Your own patterns (one on each line)" },
    noMatch: { fa: "چیزی یافت نشد.", en: "Nothing found." },
    note: {
        fa: "اگر فایلی پیش‌تر در Git ثبت شده باشد، .gitignore آن را نادیده نمی‌گیرد. نخست git rm --cached را اجرا کنید.",
        en: "A file that Git already tracks is not ignored by .gitignore. Run git rm --cached on it first.",
    },
    rename: {
        fa: "مرورگر نام فایل را بی‌نقطه (gitignore) ذخیره می‌کند. آن را به .gitignore تغییر نام دهید.",
        en: "The browser saves the file without the dot (gitignore). Rename it to .gitignore.",
    },
} as const satisfies Record<string, LocalizedText>;

export const groupLabels: Record<Template["group"], LocalizedText> = {
    language: { fa: "زبان‌ها", en: "Languages" },
    framework: { fa: "فریم‌ورک‌ها", en: "Frameworks" },
    editor: { fa: "ویرایشگرها", en: "Editors" },
    system: { fa: "سیستم‌عامل‌ها", en: "Operating systems" },
    other: { fa: "دیگر", en: "Other" },
};

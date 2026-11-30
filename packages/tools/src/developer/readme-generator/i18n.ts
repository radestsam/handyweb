import type { LocalizedText } from "@handyweb/core";

export const strings = {
    name: { fa: "نام پروژه", en: "Project name" },
    tagline: { fa: "یک جمله درباره پروژه", en: "One line about the project" },
    description: { fa: "شرح", en: "Description" },
    features: { fa: "ویژگی‌ها", en: "Features" },
    featuresHint: { fa: "هر ویژگی در یک خط", en: "One feature on each line" },
    install: { fa: "فرمان نصب", en: "Install command" },
    usage: { fa: "نمونه کاربرد", en: "Usage example" },
    usageLanguage: { fa: "زبان کد نمونه", en: "Language of the example" },
    license: { fa: "مجوز", en: "License" },
    author: { fa: "سازنده", en: "Author" },
    headings: { fa: "زبان سرفصل‌ها", en: "Heading language" },
    contributing: { fa: "بخش مشارکت", en: "Contributing section" },
    needName: { fa: "نام پروژه را بنویسید.", en: "Type the project name." },
} as const satisfies Record<string, LocalizedText>;

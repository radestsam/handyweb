import type { LocalizedText } from "@handyweb/core";

export const strings = {
    pages: { fa: "برگه", en: "pages" },
    fieldsLabel: { fa: "فیلد فرم", en: "form fields" },
    annotationsLabel: {
        fa: "نشانه (هایلایت، مهر، یادداشت)",
        en: "annotations (highlights, stamps, notes)",
    },
    another: { fa: "PDF دیگر", en: "Another PDF" },
    forms: { fa: "فیلدهای فرم را یکپارچه کن", en: "Flatten the form fields" },
    annotations: { fa: "نشانه‌ها را یکپارچه کن", en: "Flatten the annotations" },
    nothing: {
        fa: "این PDF فیلد فرم و نشانه‌ای ندارد که یکپارچه شود.",
        en: "This PDF has no form fields or annotations to flatten.",
    },
    needChoice: { fa: "دست‌کم یک گزینه را روشن کنید.", en: "Turn on at least one option." },
    apply: { fa: "یکپارچه‌سازی", en: "Flatten" },
    result: { fa: "PDF یکپارچه", en: "Flattened PDF" },
    done: { fa: "یکپارچه شد", en: "Flattened" },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۱۰۰ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (100 MB).",
    },
    reading: { fa: "در حال خواندن…", en: "Reading…" },
    note: {
        fa: "یکپارچه‌سازی فیلدها و نشانه‌ها را به محتوای ثابت برگه تبدیل می‌کند. پس از آن نمی‌شود آن‌ها را ویرایش کرد. پیوندها می‌مانند. امضای دیجیتال پس از این کار دیگر معتبر نیست. نتیجه را در یک نمایشگر PDF بررسی کنید.",
        en: "Flattening turns the fields and annotations into fixed page content, so nobody can edit them afterward. Links stay. A digital signature is no longer valid after this. Check the result in a PDF viewer.",
    },
} as const satisfies Record<string, LocalizedText>;

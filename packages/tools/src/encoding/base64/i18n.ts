import type { LocalizedText } from "@handyweb/core";

export const strings = {
    mode: { fa: "کار", en: "Operation" },
    encode: { fa: "رمزگذاری", en: "Encode" },
    decode: { fa: "رمزگشایی", en: "Decode" },
    basicAuth: { fa: "Basic Auth", en: "Basic Auth" },
    textInput: { fa: "نوشته", en: "Text" },
    base64Input: { fa: "Base64", en: "Base64" },
    urlSafe: { fa: "نویسه‌های ایمن برای URL (‎- و _‎)", en: "URL-safe alphabet (- and _)" },
    padding: { fa: "افزودن = در پایان", en: "Add = padding" },
    swap: { fa: "جابه‌جایی ورودی و خروجی", en: "Swap input and output" },
    tooLarge: {
        fa: "ورودی بیش از ۵ مگابایت است.",
        en: "The input is larger than 5 MB.",
    },
    decodeHint: {
        fa: "اسپیس‌ها و خط‌های تازه کنار گذاشته می‌شوند.",
        en: "Spaces and line breaks are ignored.",
    },
} as const satisfies Record<string, LocalizedText>;

export const basicStrings = {
    make: { fa: "ساخت سرآیند Authorization", en: "Make an Authorization header" },
    read: { fa: "خواندن سرآیند Basic", en: "Read a Basic header" },
    user: { fa: "نام کاربری", en: "User name" },
    password: { fa: "گذرواژه", en: "Password" },
    header: { fa: "سرآیند یا مقدار Base64", en: "Header or Base64 value" },
    warning: {
        fa: "Basic Auth تنها کدگذاری است، نه رمزنگاری. هر کسی که سرآیند را ببیند گذرواژه را می‌خواند، پس آن را تنها روی HTTPS بفرستید.",
        en: "Basic Auth is an encoding, not encryption. Anyone who sees the header can read the password, so send it over HTTPS only.",
    },
} as const satisfies Record<string, LocalizedText>;

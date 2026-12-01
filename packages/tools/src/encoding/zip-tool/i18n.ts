import type { LocalizedText } from "@handyweb/core";

export const strings = {
    mode: { fa: "کار", en: "Task" },
    extract: { fa: "باز کردن ZIP", en: "Open a ZIP" },
    create: { fa: "ساخت ZIP", en: "Make a ZIP" },
    zipHint: { fa: "یک فایل ZIP", en: "A ZIP file" },
    filesHint: { fa: "فایل‌هایی که در ZIP می‌روند", en: "The files to put in the ZIP" },
    files: { fa: "فایل", en: "files" },
    encrypted: { fa: "رمزدار", en: "encrypted" },
    remove: { fa: "حذف", en: "Remove" },
    compress: { fa: "فشرده‌سازی (Deflate)", en: "Compress (Deflate)" },
    makeZip: { fa: "ساخت و دانلود ZIP", en: "Make and download the ZIP" },
    note: {
        fa: "تا ۵۰۰ مگابایت. ZIPهای رمزدار و ZIP64 باز نمی‌شوند. ZIPهایی که بیش از ۱ گیگابایت داده یا نسبت فشرده‌سازی بسیار بالا دارند، برای ایمنی باز نمی‌شوند.",
        en: "Up to 500 MB. Encrypted ZIPs and ZIP64 files do not open. For safety, a ZIP with more than 1 GB of contents or a very high compression ratio does not open.",
    },
} as const satisfies Record<string, LocalizedText>;

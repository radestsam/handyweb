import type { LocalizedText } from "@handyweb/core";

export const strings = {
    pages: { fa: "برگه", en: "pages" },
    fileA: { fa: "فایل نخست (اصلی)", en: "First file (original)" },
    fileB: { fa: "فایل دوم (تازه)", en: "Second file (new)" },
    another: { fa: "تغییر فایل‌ها", en: "Change files" },
    compare: { fa: "مقایسه", en: "Compare" },
    reading: { fa: "در حال خواندن…", en: "Reading…" },
    comparing: { fa: "در حال مقایسهٔ متن…", en: "Comparing the text…" },
    tooLarge: {
        fa: "این فایل از اندازه مجاز (۱۰۰ مگابایت) بزرگ‌تر است.",
        en: "This file is larger than the limit (100 MB).",
    },
    tooManyPages: {
        fa: "هر فایل تا ۲۰۰ برگه می‌تواند داشته باشد.",
        en: "Each file can have up to 200 pages.",
    },
    summary: { fa: "خلاصه", en: "Summary" },
    same: { fa: "برگهٔ یکسان", en: "same pages" },
    changed: { fa: "برگهٔ تغییرکرده", en: "changed pages" },
    onlyA: { fa: "برگه فقط در فایل نخست", en: "pages only in the first file" },
    onlyB: { fa: "برگه فقط در فایل دوم", en: "pages only in the second file" },
    allSame: {
        fa: "متن همهٔ برگه‌ها یکسان است. مقایسهٔ تصویری هنوز می‌تواند فرق پیدا کند.",
        en: "The text of every page is the same. The picture check can still find a difference.",
    },
    page: { fa: "برگهٔ", en: "Page" },
    statusSame: { fa: "یکسان", en: "same" },
    statusChanged: { fa: "تغییر کرده", en: "changed" },
    statusOnlyA: { fa: "فقط در فایل نخست", en: "only in the first file" },
    statusOnlyB: { fa: "فقط در فایل دوم", en: "only in the second file" },
    removed: { fa: "حذف‌شده", en: "Removed" },
    added: { fa: "افزوده‌شده", en: "Added" },
    truncated: {
        fa: "تغییرهای بیشتری هست که نشان داده نمی‌شود.",
        en: "There are more changes than the tool shows.",
    },
    noText: {
        fa: "این برگه متن ندارد. اگر اسکن است، مقایسهٔ تصویری را ببینید.",
        en: "This page has no text. If it is a scan, use the picture check.",
    },
    pictures: { fa: "مقایسهٔ تصویری", en: "Picture check" },
    showPictures: { fa: "نمایش تفاوت تصویری", en: "Show the picture difference" },
    differ: { fa: "پیکسل متفاوت", en: "of pixels differ" },
    legend: {
        fa: "قرمز: جاهایی که با هم فرق دارند. خاکستری: فایل نخست.",
        en: "Red: where the pages differ. Gray: the first file.",
    },
    diffImage: { fa: "تصویر تفاوت", en: "Difference picture" },
    download: { fa: "دانلود تصویر", en: "Download picture" },
    note: {
        fa: "مقایسه در مرورگر شما انجام می‌شود و فایل‌ها بیرون نمی‌روند. مقایسهٔ متن به متن قابل‌خواندن PDF نیاز دارد و برگه‌های اسکن‌شده را نمی‌بیند. در مقایسهٔ تصویری، هر دو برگه با عرض یکسان کشیده می‌شوند.",
        en: "The comparison runs in your browser, and the files do not leave it. The text check needs a PDF with readable text and does not see scanned pages. In the picture check, both pages are drawn at the same width.",
    },
} as const satisfies Record<string, LocalizedText>;

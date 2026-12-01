import type { ToolDefinition } from "@handyweb/core";

export const cbzToPdfMeta: ToolDefinition = {
    id: "cbz-to-pdf",
    slug: "cbz-to-pdf",
    aliases: ["comic-to-pdf", "convert-cbz-to-pdf", "cbz-converter"],
    category: "pdf",
    alsoIn: [],
    related: ["images-to-pdf", "pdf-merge", "pdf-to-images"],
    tags: ["pdf", "cbz", "comic", "convert"],
    title: { fa: "تبدیل CBZ به PDF", en: "CBZ to PDF" },
    seoTitle: {
        fa: "تبدیل CBZ به PDF: کمیک و مانگا در مرورگر",
        en: "CBZ to PDF: Convert a Comic in Your Browser",
    },
    description: {
        fa: "فایل CBZ کمیک یا مانگا را به PDF تبدیل کنید. برگه‌ها به ترتیب شماره چیده می‌شوند و فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Convert a CBZ comic or manga file to a PDF. The pages follow the numbers in the file names, and the file never leaves your device.",
    },
    keywords: {
        fa: [
            "تبدیل cbz به pdf",
            "cbz به pdf",
            "تبدیل کمیک به pdf",
            "مانگا به pdf",
            "cbz converter",
        ],
        en: [
            "cbz to pdf",
            "convert cbz to pdf",
            "comic to pdf",
            "manga to pdf",
            "cbz converter offline",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["file"],
    outputKinds: ["file"],
    limits: { maxFileBytes: 200_000_000 },
    limitations: {
        fa: "فقط CBZ (ZIP) تا ۲۰۰ مگابایت، ۵۰۰ برگه و ۴۰۰ مگابایت تصویر. CBR (RAR) پشتیبانی نمی‌شود. برگه‌ها به ترتیب شماره در نام فایل‌ها چیده می‌شوند و ترتیب دیگری را نمی‌توان برگزید. تصویرهای JPEG و PNG بدون تغییر می‌روند و WebP، GIF و BMP به PNG تبدیل می‌شوند. فایل‌های ComicInfo و فراداده خوانده نمی‌شوند.",
        en: "Only CBZ (ZIP), up to 200 MB, 500 pages, and 400 MB of pictures. CBR (RAR) is not supported. The pages follow the numbers in the file names, and you cannot choose another order. JPEG and PNG pictures go in unchanged, and WebP, GIF, and BMP become PNG. ComicInfo and other metadata files are not read.",
    },
    guide: {
        steps: [
            { fa: "فایل CBZ را برگزینید یا رها کنید.", en: "Choose or drop a CBZ file." },
            {
                fa: "اندازهٔ برگه و حاشیه را برگزینید.",
                en: "Choose the page size and the margin.",
            },
            {
                fa: "«ساخت PDF» را بزنید و فایل را دانلود کنید.",
                en: "Select Make PDF, then download the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "CBR را هم تبدیل می‌کنید؟",
                    en: "Do you convert CBR too?",
                },
                answer: {
                    fa: "نه. CBR یک آرشیو RAR است و خواندن آن به کتابخانهٔ دیگری نیاز دارد. فایل را با یک برنامهٔ آرشیو به ZIP تبدیل و پسوند آن را به CBZ تغییر دهید.",
                    en: "No. CBR is a RAR archive, and reading it needs another library. Convert the file to ZIP with an archive program and rename it to CBZ.",
                },
            },
        ],
    },
};

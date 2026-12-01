import type { ToolDefinition } from "@handyweb/core";

export const cbzToPdfMeta: ToolDefinition = {
    id: "cbz-to-pdf",
    slug: "cbz-to-pdf",
    aliases: ["comic-to-pdf", "convert-cbz-to-pdf", "cbz-converter", "cbr-to-pdf"],
    category: "pdf",
    alsoIn: [],
    related: ["images-to-pdf", "pdf-merge", "pdf-to-images"],
    tags: ["pdf", "cbz", "comic", "convert"],
    title: { fa: "تبدیل CBZ و CBR به PDF", en: "CBZ and CBR to PDF" },
    seoTitle: {
        fa: "تبدیل CBZ و CBR به PDF: کمیک و مانگا",
        en: "CBZ and CBR to PDF: Convert a Comic",
    },
    description: {
        fa: "فایل CBZ یا CBR کمیک یا مانگا را به PDF تبدیل کنید. برگه‌ها به ترتیب شماره چیده می‌شوند و فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Convert a CBZ or CBR comic or manga file to a PDF. The pages follow the numbers in the file names, and the file never leaves your device.",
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
            "cbr to pdf",
            "convert cbr to pdf",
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
        fa: "CBZ (ZIP) و CBR (RAR) تا ۲۰۰ مگابایت، ۵۰۰ برگه و ۴۰۰ مگابایت تصویر. CBR با گذرواژه خوانده نمی‌شود. برای خواندن CBR یک فایل WebAssembly (حدود ۱ مگابایت) از همین سایت بارگیری می‌شود. برگه‌ها به ترتیب شماره در نام فایل‌ها چیده می‌شوند و ترتیب دیگری را نمی‌توان برگزید. تصویرهای JPEG و PNG بدون تغییر می‌روند و WebP، GIF و BMP به PNG تبدیل می‌شوند. فایل‌های ComicInfo و فراداده خوانده نمی‌شوند.",
        en: "CBZ (ZIP) and CBR (RAR), up to 200 MB, 500 pages, and 400 MB of pictures. A CBR with a password is not read. To read a CBR, the page loads a WebAssembly file (about 1 MB) from this site. The pages follow the numbers in the file names, and you cannot choose another order. JPEG and PNG pictures go in unchanged, and WebP, GIF, and BMP become PNG. ComicInfo and other metadata files are not read.",
    },
    guide: {
        steps: [
            {
                fa: "فایل CBZ یا CBR را برگزینید یا رها کنید.",
                en: "Choose or drop a CBZ or CBR file.",
            },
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
                    fa: "فایل CBR از دستگاه من بیرون می‌رود؟",
                    en: "Does my CBR leave my device?",
                },
                answer: {
                    fa: "نه. خواندن RAR در یک worker و با یک فایل WebAssembly از همین سایت انجام می‌شود و فایل شما به هیچ سروری فرستاده نمی‌شود.",
                    en: "No. A worker reads the RAR with a WebAssembly file from this site, and your file is not sent to any server.",
                },
            },
        ],
    },
};

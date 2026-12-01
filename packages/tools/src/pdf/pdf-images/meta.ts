import type { ToolDefinition } from "@handyweb/core";

export const pdfImagesMeta: ToolDefinition = {
    id: "pdf-images",
    slug: "pdf-images",
    aliases: ["extract-images-from-pdf", "pdf-image-extractor", "pdf-extract-images"],
    category: "pdf",
    alsoIn: [],
    related: ["pdf-to-images", "pdf-text", "images-to-pdf"],
    tags: ["pdf", "images", "extract"],
    title: { fa: "استخراج تصویرها از PDF", en: "PDF Image Extractor" },
    seoTitle: {
        fa: "استخراج تصویرها از PDF با کیفیت اصلی",
        en: "PDF Image Extractor: Save the Images of a PDF",
    },
    description: {
        fa: "تصویرهای داخل یک PDF را با کیفیت اصلی بیرون بکشید و تک‌تک یا یک‌جا در یک فایل ZIP دانلود کنید. فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Pull the images out of a PDF at their original quality, and download them one by one or all at once in a ZIP file. The file never leaves your device.",
    },
    keywords: {
        fa: [
            "استخراج تصویر از pdf",
            "گرفتن عکس از pdf",
            "ذخیره تصاویر pdf",
            "بیرون کشیدن عکس از pdf",
            "pdf به عکس با کیفیت اصلی",
        ],
        en: [
            "extract images from pdf",
            "save images from pdf",
            "pdf image extractor",
            "get pictures out of a pdf",
            "pdf images offline",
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
    limits: { maxFileBytes: 100_000_000 },
    limitations: {
        fa: "PDF تا ۱۰۰ مگابایت و تا ۵۰۰ تصویر. PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. JPEGها بدون تغییر و تصویرهای رنگی یا خاکستری ۸ بیتی به PNG بیرون می‌آیند. تصویرهای JPEG 2000، CMYK، رنگ نمایه‌ای و قالب‌های اسکن (CCITT و JBIG2) خوانده نمی‌شوند و شمارش می‌شوند. اگر برگه تصویر را بریده یا چرخانده باشد، آن اثر در خروجی نیست. نقشه‌های برداری و متن تصویر نیستند و بیرون نمی‌آیند. برای عکس‌گرفتن از کل برگه از «PDF به تصویر» استفاده کنید.",
        en: "PDFs up to 100 MB and up to 500 images. Password-protected PDFs are not accepted. JPEGs come out unchanged, and 8-bit color or gray images come out as PNG. JPEG 2000, CMYK, indexed-color, and scan formats (CCITT and JBIG2) cannot be read, and the tool counts them. A crop or turn that the page applied is not in the output. Vector drawings and text are not images and do not come out. To capture a whole page, use PDF to Images.",
    },
    guide: {
        steps: [
            { fa: "یک فایل PDF برگزینید یا رها کنید.", en: "Choose or drop a PDF file." },
            {
                fa: "«استخراج تصویرها» را بزنید.",
                en: "Select Extract images.",
            },
            {
                fa: "تصویرها را تک‌تک یا یک‌جا در یک ZIP دانلود کنید.",
                en: "Download the images one by one, or all at once in a ZIP.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "فرق این با «PDF به تصویر» چیست؟",
                    en: "How is this different from PDF to Images?",
                },
                answer: {
                    fa: "«PDF به تصویر» هر برگه را عکس می‌گیرد. این ابزار تصویرهایی را که درون فایل ذخیره شده‌اند با همان کیفیت بیرون می‌کشد.",
                    en: "PDF to Images takes a picture of each page. This tool pulls out the pictures that are stored in the file, at their own quality.",
                },
            },
        ],
    },
};

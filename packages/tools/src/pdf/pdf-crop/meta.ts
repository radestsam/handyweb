import type { ToolDefinition } from "@handyweb/core";

export const pdfCropMeta: ToolDefinition = {
    id: "pdf-crop",
    slug: "pdf-crop",
    aliases: ["crop-pdf", "trim-pdf-margins", "pdf-cropper", "cut-pdf-margins"],
    category: "pdf",
    alsoIn: [],
    related: ["pdf-pages", "pdf-metadata", "pdf-merge"],
    tags: ["pdf", "crop", "margins"],
    title: { fa: "برش حاشیهٔ PDF", en: "PDF Crop" },
    seoTitle: {
        fa: "برش حاشیهٔ PDF: برگه‌ها را کوچک‌تر کنید",
        en: "PDF Crop: Trim the Margins of Pages",
    },
    description: {
        fa: "حاشیهٔ برگه‌های PDF را ببرید: روی پیش‌نمایش بکشید یا درصد حاشیه‌ها را بنویسید و روی یک برگه یا همهٔ برگه‌ها اعمال کنید. فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Trim the margins of PDF pages: drag on the preview or type the margin percentages, and apply them to one page or all pages. The file never leaves your device.",
    },
    keywords: {
        fa: [
            "برش pdf",
            "بریدن حاشیه pdf",
            "کراپ pdf",
            "کوچک کردن اندازه برگه pdf",
            "حذف حاشیه سفید pdf",
        ],
        en: [
            "crop pdf",
            "trim pdf margins",
            "remove white margins from pdf",
            "pdf cropper offline",
            "cut pdf pages",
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
        fa: "PDF تا ۱۰۰ مگابایت. PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. برش فقط ناحیهٔ نمایش و چاپ (CropBox) را کوچک می‌کند و بخش بریده‌شده در فایل می‌ماند. برای حذف واقعی اطلاعات از برش استفاده نکنید. حاشیه‌ها به درصد برگه‌اند، پس روی برگه‌هایی با اندازهٔ متفاوت هم اعمال می‌شوند. کشیدن روی پیش‌نمایش به ماوس یا صفحهٔ لمسی نیاز دارد و حاشیه‌ها را می‌شود با صفحه‌کلید هم نوشت.",
        en: "PDFs up to 100 MB. Password-protected PDFs are not accepted. Cropping only shrinks the area that a viewer shows and prints (the CropBox), and the cut part stays in the file. Do not use cropping to remove information for good. The margins are percentages of the page, so they also work on pages of different sizes. Dragging on the preview needs a mouse or a touch screen, and the margins can also be typed.",
    },
    guide: {
        steps: [
            { fa: "یک فایل PDF برگزینید یا رها کنید.", en: "Choose or drop a PDF file." },
            {
                fa: "روی پیش‌نمایش بکشید، یا درصد حاشیهٔ هر سو را بنویسید.",
                en: "Drag on the preview, or type the margin percentage for each side.",
            },
            {
                fa: "یک برگه یا همهٔ برگه‌ها را برگزینید، «برش و ساخت PDF» را بزنید و دانلود کنید.",
                en: "Choose one page or all pages, select Crop and make PDF, then download.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "آیا بخش بریده‌شده از فایل پاک می‌شود؟",
                    en: "Is the cut part removed from the file?",
                },
                answer: {
                    fa: "نه. فقط ناحیهٔ نمایش کوچک می‌شود. اگر باید اطلاعاتی برای همیشه حذف شود، آن را با ابزار حذف (redact) پاک کنید.",
                    en: "No. Only the visible area becomes smaller. If information must be removed for good, remove it with a redaction tool.",
                },
            },
        ],
    },
};

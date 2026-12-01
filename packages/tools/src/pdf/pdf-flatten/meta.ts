import type { ToolDefinition } from "@handyweb/core";

export const pdfFlattenMeta: ToolDefinition = {
    id: "pdf-flatten",
    slug: "pdf-flatten",
    aliases: ["flatten-pdf", "flatten-pdf-form", "pdf-flattener", "lock-pdf-form"],
    category: "pdf",
    alsoIn: [],
    related: ["pdf-metadata", "pdf-pages", "pdf-merge"],
    tags: ["pdf", "flatten", "form", "annotations"],
    title: { fa: "یکپارچه‌سازی PDF", en: "PDF Flatten" },
    seoTitle: {
        fa: "یکپارچه‌سازی PDF: فرم و نشانه‌ها ثابت شوند",
        en: "PDF Flatten: Make Forms and Notes Permanent",
    },
    description: {
        fa: "فیلدهای فرم و نشانه‌های PDF را به محتوای ثابت برگه تبدیل کنید تا دیگر ویرایش‌شدنی نباشند. فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Turn the form fields and annotations of a PDF into fixed page content, so nobody can edit them. The file never leaves your device.",
    },
    keywords: {
        fa: [
            "یکپارچه سازی pdf",
            "غیرقابل ویرایش کردن فرم pdf",
            "flatten pdf فارسی",
            "ثابت کردن فیلدهای pdf",
            "تبدیل فرم pdf به متن ثابت",
        ],
        en: [
            "flatten pdf",
            "flatten pdf form",
            "make pdf form uneditable",
            "flatten pdf annotations",
            "pdf flattener offline",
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
        fa: "PDF تا ۱۰۰ مگابایت. PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. فقط نشانه‌هایی که تصویر آماده دارند (هایلایت، مهر، یادداشت) در برگه کشیده می‌شوند؛ نشانه‌های بدون تصویر پاک می‌شوند. پیوندها می‌مانند. فیلدهایی که متن غیرلاتین دارند و تصویر آماده ندارند ممکن است یکپارچه نشوند. امضای دیجیتال پس از این کار دیگر معتبر نیست.",
        en: "PDFs up to 100 MB. Password-protected PDFs are not accepted. Only annotations that have a ready picture (highlights, stamps, notes) are drawn into the page, and annotations without a picture are removed. Links stay. Fields with non-Latin text and no ready picture may not flatten. A digital signature is no longer valid after this.",
    },
    guide: {
        steps: [
            { fa: "یک فایل PDF برگزینید یا رها کنید.", en: "Choose or drop a PDF file." },
            {
                fa: "برگزینید که فیلدهای فرم، نشانه‌ها یا هر دو یکپارچه شوند.",
                en: "Choose whether to flatten the form fields, the annotations, or both.",
            },
            {
                fa: "«یکپارچه‌سازی» را بزنید و فایل را دانلود کنید.",
                en: "Select Flatten, then download the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "یکپارچه‌سازی چه فرقی با پر کردن فرم دارد؟",
                    en: "How is flattening different from filling a form?",
                },
                answer: {
                    fa: "پر کردن فرم مقدار فیلدها را می‌نویسد و فیلدها ویرایش‌شدنی می‌مانند. یکپارچه‌سازی آن‌ها را به محتوای ثابت برگه تبدیل می‌کند.",
                    en: "Filling a form writes the field values, and the fields stay editable. Flattening turns them into fixed page content.",
                },
            },
        ],
    },
};

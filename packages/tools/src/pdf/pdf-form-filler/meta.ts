import type { ToolDefinition } from "@handyweb/core";

export const pdfFormFillerMeta: ToolDefinition = {
    id: "pdf-form-filler",
    slug: "pdf-form-filler",
    aliases: ["fill-pdf-form", "pdf-form-fill", "fillable-pdf"],
    category: "pdf",
    alsoIn: [],
    related: ["pdf-page-numbers", "pdf-metadata", "pdf-merge"],
    tags: ["pdf", "form", "fill", "acroform"],
    title: { fa: "پر کردن فرم PDF", en: "PDF Form Filler" },
    seoTitle: {
        fa: "پر کردن فرم PDF آنلاین بدون ارسال فایل",
        en: "PDF Form Filler: Fill Form Fields in Your Browser",
    },
    description: {
        fa: "پر کردن فرم PDF: فیلدهای متنی، کادرهای تیک، فهرست‌ها و گزینه‌های فرم را پر کنید و فایل را بدون ارسال به جایی دانلود کنید.",
        en: "Fill the text fields, check boxes, drop-down lists, and options of a PDF form, and download the file. The file never leaves your device.",
    },
    keywords: {
        fa: [
            "پر کردن فرم pdf",
            "فرم pdf آنلاین",
            "ویرایش فرم pdf",
            "پر کردن pdf فارسی",
            "فرم pdf قابل پر شدن",
        ],
        en: [
            "fill pdf form",
            "fill pdf online",
            "fillable pdf",
            "pdf form filler offline",
            "edit pdf form fields",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["file", "text"],
    outputKinds: ["file"],
    limits: { maxFileBytes: 100_000_000 },
    limitations: {
        fa: "PDF تا ۱۰۰ مگابایت و تا ۳۰۰ فیلد. فقط فرم‌های AcroForm پر می‌شوند و فیلدهای دکمه و امضا نادیده گرفته می‌شوند. متن فارسی در فایل ذخیره می‌شود و نمایش آن به نمایشگر PDF بستگی دارد (Acrobat، Chrome و Firefox آن را می‌کشند). در حالت یکپارچه‌سازی فقط متن لاتین پذیرفته می‌شود. PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. امضای دیجیتال پس از پر کردن فرم دیگر معتبر نیست.",
        en: "PDFs up to 100 MB and up to 300 fields. Only AcroForm forms are filled, and button and signature fields are skipped. Persian text is stored in the file, and the PDF viewer draws it (Acrobat, Chrome, and Firefox do). Flattening accepts only Latin text. Password-protected PDFs are not accepted. A digital signature is no longer valid after the form is filled.",
    },
    guide: {
        steps: [
            { fa: "یک فرم PDF برگزینید یا رها کنید.", en: "Choose or drop a PDF form." },
            {
                fa: "فیلدها را پر کنید.",
                en: "Fill in the fields.",
            },
            {
                fa: "«ساخت PDF» را بزنید و فایل را دانلود کنید.",
                en: "Select Make PDF, then download the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا فیلدی نمی‌بینم؟",
                    en: "Why do I see no fields?",
                },
                answer: {
                    fa: "این PDF فرم قابل پر شدن ندارد. اسکن یا PDF ساده فیلد ندارد و این ابزار روی آن چیزی نمی‌نویسد.",
                    en: "This PDF has no fillable form. A scan or a plain PDF has no fields, and this tool does not write on top of it.",
                },
            },
            {
                question: {
                    fa: "یکپارچه‌سازی چیست؟",
                    en: "What does flattening do?",
                },
                answer: {
                    fa: "فیلدها به متن ثابت روی برگه تبدیل می‌شوند و دیگر ویرایش‌شدنی نیستند.",
                    en: "It turns the fields into fixed content on the page, so nobody can edit them again.",
                },
            },
        ],
    },
};

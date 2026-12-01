import type { ToolDefinition } from "@handyweb/core";

export const invoiceGeneratorMeta: ToolDefinition = {
    id: "invoice-generator",
    slug: "invoice-generator",
    aliases: ["invoice-maker", "create-invoice", "persian-invoice", "factor-saz"],
    category: "pdf",
    alsoIn: ["calculators"],
    related: ["images-to-pdf", "pdf-merge", "pdf-metadata"],
    tags: ["invoice", "pdf", "persian", "factor"],
    title: { fa: "فاکتورساز فارسی و انگلیسی", en: "Invoice Generator" },
    seoTitle: {
        fa: "فاکتورساز فارسی و انگلیسی: ساخت فاکتور PDF",
        en: "Invoice Generator: Make a PDF Invoice",
    },
    description: {
        fa: "فاکتور PDF بسازید: قالب فارسی با تاریخ شمسی، تومان و مالیات بر ارزش افزوده، یا قالب انگلیسی. اطلاعات در مرورگر شما می‌ماند.",
        en: "Make a PDF invoice with a Persian template (Jalali date, Toman, VAT) or an English one. The details stay in your browser.",
    },
    keywords: {
        fa: [
            "فاکتورساز",
            "ساخت فاکتور فارسی",
            "فاکتور فروش pdf",
            "ساخت فاکتور آنلاین",
            "فاکتور با تاریخ شمسی",
        ],
        en: [
            "invoice generator",
            "make an invoice pdf",
            "persian invoice",
            "free invoice maker",
            "invoice generator offline",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["file"],
    limits: { maxInputBytes: 100_000 },
    limitations: {
        fa: "تا ۱۰۰ ردیف. متن PDF به‌صورت تصویر است و در جستجو یا کپی پیدا نمی‌شود. فاکتور رسمی سامانه مودیان (با شناسه یکتا و ارسال به سازمان امور مالیاتی) نیست و فقط یک سند چاپی ساده است. نرخ پیش‌فرض مالیات ممکن است کهنه باشد و باید آن را بررسی کنید. اطلاعات ذخیره نمی‌شود و با بستن صفحه پاک می‌شود. یک نوع مالیات و یک تخفیف برای کل فاکتور پشتیبانی می‌شود، نه تخفیف یا مالیات جدا برای هر ردیف.",
        en: "Up to 100 rows. The text in the PDF is a picture, so it cannot be searched or copied. It is not an official invoice of the Iranian Moudiyan system (with a unique tax ID and a report to the tax authority), only a simple printable document. The default tax rate can be out of date, so check it. Nothing is saved, and closing the page clears everything. One tax rate and one discount apply to the whole invoice, not to single rows.",
    },
    guide: {
        steps: [
            {
                fa: "کشور و قالب را برگزینید: فارسی با تومان یا انگلیسی.",
                en: "Choose the country and template: Persian with Toman, or English.",
            },
            {
                fa: "مشخصات فروشنده و خریدار و ردیف‌های کالا را بنویسید.",
                en: "Fill in the seller, the buyer, and the item rows.",
            },
            {
                fa: "نرخ مالیات را بررسی کنید، «ساخت فاکتور PDF» را بزنید و فایل را دانلود کنید.",
                en: "Check the tax rate, select Make invoice PDF, then download the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "این فاکتور برای سامانه مودیان معتبر است؟",
                    en: "Is this invoice valid for the Moudiyan system?",
                },
                answer: {
                    fa: "نه. این ابزار یک سند چاپی ساده می‌سازد. اگر مشمول سامانه مودیان هستید، فاکتور باید از راه همان سامانه صادر شود.",
                    en: "No. This tool makes a simple printable document. If you must use the Moudiyan system, issue the invoice through that system.",
                },
            },
            {
                question: {
                    fa: "اطلاعات مشتری‌های من ذخیره می‌شود؟",
                    en: "Is the data of my customers saved?",
                },
                answer: {
                    fa: "نه. هیچ‌چیز ذخیره یا فرستاده نمی‌شود. فاکتور در مرورگر شما ساخته می‌شود و با بستن صفحه پاک می‌شود.",
                    en: "No. Nothing is saved or sent. The invoice is made in your browser, and closing the page clears it.",
                },
            },
        ],
    },
};

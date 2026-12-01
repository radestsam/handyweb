import type { ToolDefinition } from "@handyweb/core";

export const pdfWatermarkMeta: ToolDefinition = {
    id: "pdf-watermark",
    slug: "pdf-watermark",
    aliases: ["add-watermark-to-pdf", "watermark-pdf", "pdf-stamp", "pdf-overlay", "overlay-pdf"],
    category: "pdf",
    alsoIn: [],
    related: ["image-watermark", "pdf-metadata", "pdf-merge"],
    tags: ["pdf", "watermark", "stamp"],
    title: { fa: "واترمارک و روکش PDF", en: "PDF Watermark and Overlay" },
    seoTitle: {
        fa: "واترمارک و روکش PDF با متن فارسی",
        en: "PDF Watermark and Overlay: Stamp Every Page",
    },
    description: {
        fa: "واترمارک و روکش PDF: متنی مانند «محرمانه»، یک تصویر یا برگه‌های یک PDF دیگر را روی همه صفحه‌ها بگذارید، با زاویه، اندازه و پررنگی دلخواه.",
        en: "Put a text such as CONFIDENTIAL, a picture, or pages of another PDF on every page of a PDF, with the angle, size, and opacity you choose.",
    },
    keywords: {
        fa: [
            "واترمارک pdf",
            "افزودن واترمارک به pdf",
            "مهر روی pdf",
            "نوشتن محرمانه روی pdf",
            "واترمارک فارسی pdf",
            "روکش pdf",
            "گذاشتن pdf روی pdf",
        ],
        en: [
            "watermark pdf",
            "add watermark to pdf",
            "pdf confidential stamp",
            "pdf text watermark",
            "watermark pdf offline",
            "pdf overlay",
            "overlay pdf on pdf",
            "add image to every pdf page",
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
        fa: "PDF تا ۱۰۰ مگابایت، متن تا ۱۰۰ نویسه و تصویر یا PDF روکش تا ۵۰ مگابایت. PDF قفل‌شده با گذرواژه پذیرفته نمی‌شود. واترمارک متنی تصویری از متن است، پس در جستجوی PDF پیدا نمی‌شود. روکش همیشه روی محتوای برگه می‌نشیند، نه زیر آن (برای سربرگ زیر متن مناسب نیست). فقط برگهٔ اول یا برگه‌های هم‌شماره از PDF روکش به کار می‌رود، و روکش با یک ویرایشگر PDF پاک‌شدنی است. امضای دیجیتال پس از افزودن واترمارک دیگر معتبر نیست.",
        en: "PDFs up to 100 MB, text up to 100 characters, and a picture or an overlay PDF up to 50 MB. Password-protected PDFs are not accepted. A text watermark is a picture of the text, so a PDF search does not find it. An overlay always sits on top of the page content, not under it, so it does not suit a letterhead that must stay behind the text. Only the first page of the overlay PDF, or the pages with the same number, are used. A PDF editor can remove an overlay. A digital signature is no longer valid after the watermark is added.",
    },
    guide: {
        steps: [
            { fa: "یک فایل PDF برگزینید یا رها کنید.", en: "Choose or drop a PDF file." },
            {
                fa: "متن، یک تصویر یا برگه‌های یک PDF دیگر را برگزینید و چینش، زاویه، اندازه و پررنگی را تنظیم کنید.",
                en: "Choose a text, a picture, or pages of another PDF, then set the layout, angle, size, and opacity.",
            },
            {
                fa: "«افزودن واترمارک» یا «افزودن روکش» را بزنید و فایل را دانلود کنید.",
                en: "Select Add watermark or Add overlay, then download the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "آیا واترمارک فارسی درست نشان داده می‌شود؟",
                    en: "Does a Persian watermark show correctly?",
                },
                answer: {
                    fa: "بله. مرورگر متن را با فونت فارسی سایت می‌کشد و حروف درست به هم می‌چسبند.",
                    en: "Yes. The browser draws the text with the Persian font of the site, so the letters join correctly.",
                },
            },
            {
                question: {
                    fa: "می‌توان برگهٔ PDF دیگر را زیر متن گذاشت؟",
                    en: "Can I put the other PDF under the text?",
                },
                answer: {
                    fa: "نه. روکش همیشه روی محتوای برگه می‌نشیند. اگر برگهٔ روکش پس‌زمینهٔ سفید دارد، متن زیر آن پنهان می‌شود. پررنگی را کم کنید یا از یک روکش بدون پس‌زمینه استفاده کنید.",
                    en: "No. An overlay always sits on top of the page content. If the overlay page has a white background, it hides the text below. Lower the opacity, or use an overlay without a background.",
                },
            },
        ],
    },
};

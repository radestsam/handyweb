import type { ToolDefinition } from "@handyweb/core";

export const resumeBuilderMeta: ToolDefinition = {
    id: "resume-builder",
    slug: "resume-builder",
    aliases: ["cv-maker", "resume-maker", "persian-resume", "rezome-saz"],
    category: "pdf",
    alsoIn: ["persian"],
    related: ["invoice-generator", "images-to-pdf", "pdf-merge"],
    tags: ["resume", "cv", "pdf", "html", "persian"],
    title: { fa: "رزومه‌ساز فارسی و انگلیسی", en: "Resume Builder" },
    seoTitle: {
        fa: "رزومه‌ساز فارسی و انگلیسی: ساخت رزومه PDF",
        en: "Resume Builder: Make a CV as PDF or HTML",
    },
    description: {
        fa: "رزومه فارسی یا انگلیسی بسازید و به‌صورت PDF یا HTML دانلود کنید. قالب راست‌به‌چپ و تک‌ستونی است و اطلاعات شما در مرورگر می‌ماند.",
        en: "Make a Persian or English resume and download it as a PDF or an HTML file. The template has one column, and your details stay in your browser.",
    },
    keywords: {
        fa: ["رزومه ساز", "ساخت رزومه فارسی", "رزومه ساز آنلاین", "رزومه pdf", "قالب رزومه فارسی"],
        en: [
            "resume builder",
            "cv maker",
            "persian resume",
            "resume builder offline",
            "make a resume pdf",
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
        fa: "تا ۲۰ سابقهٔ کاری و ۲۰ مورد تحصیلی. یک قالب تک‌ستونی با سه رنگ؛ عکس، ستون کناری و قالب‌های دیگر ندارد. متن PDF به‌صورت تصویر است و در جستجو یا کپی پیدا نمی‌شود، و سامانه‌های استخدام نمی‌توانند آن را بخوانند: برای ارسال به آن‌ها فایل HTML را در Word یا مرورگر باز و خودتان PDF متنی بسازید. اطلاعات ذخیره نمی‌شود و با بستن صفحه پاک می‌شود.",
        en: "Up to 20 jobs and 20 education entries. One single-column template in three colors; there is no photo, side column, or other template. The text in the PDF is a picture, so it cannot be searched or copied, and a hiring system cannot read it: for those, open the HTML file in a browser or Word and save a text PDF yourself. Nothing is saved, and closing the page clears everything.",
    },
    guide: {
        steps: [
            {
                fa: "زبان رزومه را برگزینید: فارسی یا انگلیسی.",
                en: "Choose the language: Persian or English.",
            },
            {
                fa: "مشخصات، سوابق کاری، تحصیلات و مهارت‌ها را بنویسید.",
                en: "Fill in your details, experience, education, and skills.",
            },
            {
                fa: "«ساخت رزومه» را بزنید و PDF یا HTML را دانلود کنید.",
                en: "Select Make resume, then download the PDF or the HTML file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "اطلاعات رزومه من ذخیره می‌شود؟",
                    en: "Is my resume saved anywhere?",
                },
                answer: {
                    fa: "نه. هیچ‌چیز ذخیره یا فرستاده نمی‌شود. رزومه در مرورگر شما ساخته می‌شود و با بستن صفحه پاک می‌شود. پیش از بستن صفحه فایل را دانلود کنید.",
                    en: "No. Nothing is saved or sent. The resume is made in your browser and is cleared when you close the page, so download the file first.",
                },
            },
            {
                question: {
                    fa: "فایل HTML به چه درد می‌خورد؟",
                    en: "What is the HTML file for?",
                },
                answer: {
                    fa: "متن آن قابل انتخاب و ویرایش است. آن را در مرورگر باز کنید و با «چاپ» یک PDF متنی بسازید، یا در Word بگشایید.",
                    en: "Its text can be selected and edited. Open it in a browser and use Print to make a text PDF, or open it in Word.",
                },
            },
        ],
    },
};

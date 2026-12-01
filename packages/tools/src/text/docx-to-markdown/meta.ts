import type { ToolDefinition } from "@handyweb/core";

export const docxToMarkdownMeta: ToolDefinition = {
    id: "docx-to-markdown",
    slug: "docx-to-markdown",
    aliases: ["word-to-markdown", "docx-to-md", "convert-docx-to-markdown"],
    category: "text",
    alsoIn: [],
    related: ["markdown-editor", "markdown-table-editor", "pdf-text"],
    tags: ["docx", "word", "markdown", "convert"],
    title: { fa: "تبدیل DOCX به Markdown", en: "DOCX to Markdown" },
    seoTitle: {
        fa: "تبدیل DOCX به Markdown: فایل Word در مرورگر",
        en: "DOCX to Markdown: Convert Word Files Online",
    },
    description: {
        fa: "فایل Word (DOCX) را به Markdown تبدیل کنید. سرتیتر، فهرست، جدول و پیوند حفظ می‌شود و فایل از دستگاه شما بیرون نمی‌رود.",
        en: "Convert a Word (DOCX) file to Markdown. Headings, lists, tables, and links are kept, and the file never leaves your device.",
    },
    keywords: {
        fa: [
            "تبدیل docx به markdown",
            "تبدیل ورد به مارک داون",
            "docx به md",
            "تبدیل word به markdown",
            "تبدیل فایل ورد به markdown",
        ],
        en: [
            "docx to markdown",
            "word to markdown",
            "convert docx to md",
            "docx to markdown converter offline",
            "word document to markdown",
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
    outputKinds: ["text", "file"],
    limits: { maxFileBytes: 50_000_000 },
    limitations: {
        fa: "فقط DOCX تا ۵۰ مگابایت (فایل DOC قدیمی پشتیبانی نمی‌شود). چینش برگه، رنگ، فونت، جعبه‌های متن، شکل‌ها و تغییرهای ردیابی‌شده بیرون نمی‌آید. جدول‌های دارای سلول ادغام‌شده ساده می‌شوند و جدول Markdown سطر نخست را سرستون می‌گیرد. نتیجه به سبک‌های Word بستگی دارد: متنی که فقط درشت شده ولی سبک سرتیتر ندارد، سرتیتر نمی‌شود. جهت راست‌به‌چپ نگه داشته نمی‌شود، چون Markdown جهت ندارد.",
        en: "Only DOCX, up to 50 MB (the old DOC format is not supported). Page layout, colors, fonts, text boxes, shapes, and tracked changes are not kept. A table with merged cells is simplified, and a Markdown table takes its first row as the header. The result follows the Word styles: text that is only made bigger, without a heading style, does not become a heading. Right-to-left direction is not kept, because Markdown has none.",
    },
    guide: {
        steps: [
            { fa: "فایل DOCX را برگزینید یا رها کنید.", en: "Choose or drop a DOCX file." },
            {
                fa: "برای تصویرها یکی از دو گزینه را برگزینید.",
                en: "Choose what to do with the pictures.",
            },
            {
                fa: "نتیجه را کپی کنید یا فایل Markdown را دانلود کنید.",
                en: "Copy the result, or download the Markdown file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "فایل Word من به جایی فرستاده می‌شود؟",
                    en: "Is my Word file sent anywhere?",
                },
                answer: {
                    fa: "نه. تبدیل در مرورگر شما انجام می‌شود و فایل و متن آن به هیچ سروری نمی‌رود.",
                    en: "No. The conversion runs in your browser, and neither the file nor its text goes to a server.",
                },
            },
            {
                question: {
                    fa: "چرا سرتیتر من سرتیتر نشد؟",
                    en: "Why did my heading not become a heading?",
                },
                answer: {
                    fa: "ابزار سبک پاراگراف را می‌خواند. در Word سبک «Heading 1» یا «Heading 2» را به آن بدهید و دوباره تبدیل کنید.",
                    en: "The tool reads the paragraph style. In Word, give the paragraph the Heading 1 or Heading 2 style, then convert it again.",
                },
            },
        ],
    },
};

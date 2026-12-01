import type { ToolDefinition } from "@handyweb/core";

export const markdownToDocxMeta: ToolDefinition = {
    id: "markdown-to-docx",
    slug: "markdown-to-docx",
    aliases: ["markdown-to-word", "md-to-docx", "convert-markdown-to-docx"],
    category: "text",
    alsoIn: [],
    related: ["docx-to-markdown", "markdown-editor", "markdown-table-editor"],
    tags: ["markdown", "docx", "word", "convert"],
    title: { fa: "تبدیل Markdown به DOCX", en: "Markdown to DOCX" },
    seoTitle: {
        fa: "تبدیل Markdown به DOCX و Word با متن فارسی",
        en: "Markdown to DOCX: Make a Word File",
    },
    description: {
        fa: "Markdown را به فایل Word (DOCX) تبدیل کنید. سرتیتر، فهرست، جدول و پیوند ساخته می‌شود و متن فارسی از راست به چپ نوشته می‌شود.",
        en: "Turn Markdown into a Word (DOCX) file. Headings, lists, tables, and links are made, and Persian text reads from right to left.",
    },
    keywords: {
        fa: [
            "تبدیل markdown به docx",
            "تبدیل مارک داون به ورد",
            "markdown به word",
            "ساخت فایل ورد از markdown",
            "md به docx فارسی",
        ],
        en: [
            "markdown to docx",
            "markdown to word",
            "convert md to docx",
            "markdown to docx converter offline",
            "markdown to word rtl",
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
    limits: { maxInputBytes: 2_000_000 },
    limitations: {
        fa: "متن تا ۲ میلیون نویسه. تصویر، فرمول، پاورقی و HTML خام در فایل نمی‌آید: تصویر به نوشتهٔ جایگزینش تبدیل می‌شود. فونت‌ها و رنگ‌ها پیش‌فرض Word هستند و تغییر نمی‌کنند. فایل در Word، LibreOffice و برنامه‌های مشابه باز می‌شود، اما ظاهر دقیق آن در هر برنامه کمی فرق می‌کند. جهت متن فارسی برای هر پاراگراف از نخستین حرف آن تشخیص داده می‌شود.",
        en: "Text up to 2 million characters. Pictures, formulas, footnotes, and raw HTML are not carried over: a picture becomes its alt text. Fonts and colors are the Word defaults and cannot be changed. The file opens in Word, LibreOffice, and similar programs, but the exact look differs a little in each one. The direction of a paragraph comes from its first letter.",
    },
    guide: {
        steps: [
            {
                fa: "Markdown را بنویسید یا بچسبانید.",
                en: "Write or paste the Markdown.",
            },
            {
                fa: "جهت متن را برگزینید: خودکار برای هر پاراگراف، راست به چپ یا چپ به راست.",
                en: "Choose the direction: automatic for each paragraph, right to left, or left to right.",
            },
            {
                fa: "«ساخت فایل DOCX» را بزنید و فایل را دانلود کنید.",
                en: "Select Make DOCX file, then download the file.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "متن فارسی در Word از راست به چپ نوشته می‌شود؟",
                    en: "Does Persian text read from right to left in Word?",
                },
                answer: {
                    fa: "بله. پاراگراف‌هایی که با حرف فارسی یا عربی شروع می‌شوند راست‌به‌چپ می‌شوند، و فهرست و جدول هم جهت درست را می‌گیرند. می‌توانید جهت را برای همهٔ متن هم ثابت کنید.",
                    en: "Yes. A paragraph that starts with a Persian or Arabic letter is set right to left, and lists and tables follow it. You can also fix the direction for the whole text.",
                },
            },
            {
                question: {
                    fa: "متن من به سروری فرستاده می‌شود؟",
                    en: "Is my text sent to a server?",
                },
                answer: {
                    fa: "نه. فایل DOCX در مرورگر شما ساخته می‌شود و متن شما از دستگاهتان بیرون نمی‌رود.",
                    en: "No. The DOCX file is made in your browser, and your text stays on your device.",
                },
            },
        ],
    },
};

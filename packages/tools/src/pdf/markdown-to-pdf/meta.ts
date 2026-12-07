import type { ToolDefinition } from "@handyweb/core";

export const markdownToPdfMeta: ToolDefinition = {
    id: "markdown-to-pdf",
    slug: "markdown-to-pdf",
    aliases: ["md-to-pdf", "markdown-pdf", "convert-markdown-to-pdf", "persian-markdown-to-pdf"],
    category: "pdf",
    alsoIn: ["developer"],
    related: ["markdown-editor", "text-to-pdf", "markdown-to-docx"],
    tags: ["markdown", "pdf", "fonts", "persian", "print"],
    title: { fa: "تبدیل Markdown به PDF", en: "Markdown to PDF" },
    seoTitle: {
        fa: "تبدیل Markdown به PDF آنلاین با قلم دلخواه",
        en: "Markdown to PDF Converter with Custom Fonts",
    },
    description: {
        fa: "Markdown را آنلاین به PDF تبدیل کنید. قلم، اندازهٔ برگه و حاشیه را خودتان انتخاب کنید. متن فارسی درست چاپ می‌شود و فایل شما آپلود نمی‌شود.",
        en: "Convert Markdown to PDF in your browser. Choose your fonts, page size, and margins. Text stays selectable, Persian prints correctly, and nothing is uploaded.",
    },
    keywords: {
        fa: [
            "تبدیل markdown به pdf",
            "تبدیل md به pdf",
            "تبدیل مارک‌داون به پی دی اف",
            "markdown به pdf آنلاین",
            "تبدیل markdown به pdf فارسی",
        ],
        en: [
            "markdown to pdf",
            "markdown to pdf converter",
            "convert markdown to pdf",
            "md to pdf",
            "markdown to pdf online",
            "markdown to pdf custom fonts",
            "persian markdown to pdf",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "beta",
    status: "published",
    featured: false,
    inputKinds: ["text", "file"],
    outputKinds: ["file"],
    limits: { maxInputBytes: 1_500_000, maxFileBytes: 2_000_000 },
    limitations: {
        fa: "مرورگر PDF را می‌سازد، پس در پنجرهٔ چاپ باید «ذخیره به‌صورت PDF» را بزنید. متن تا ۵۰۰ هزار نویسه و فایل تا ۲ مگابایت. قلم‌ها از یک فهرست ثابت‌اند و هنوز نمی‌توانید قلم خودتان را بیاورید. تصویر اینترنتی نشان داده نمی‌شود، فقط تصویر جاسازی‌شده در خود فایل. کد رنگ‌بندی نمی‌شود.",
        en: "Your browser makes the PDF, so choose Save as PDF in the print dialog. Text up to 500,000 characters and files up to 2 MB. Fonts come from a fixed list, and you can't add your own yet. Images from the web don't load, only images embedded in the file. Code blocks have no syntax colors.",
    },
    guide: {
        steps: [
            {
                fa: "Markdown را بنویسید یا بچسبانید، یا یک فایل .md باز کنید.",
                en: "Paste your Markdown or open an .md file.",
            },
            {
                fa: "قلم، اندازهٔ برگه، حاشیه و جهت متن را انتخاب کنید. پیش‌نمایش همان برگه را نشان می‌دهد.",
                en: "Pick your fonts, page size, margins, and text direction. The preview shows the page.",
            },
            {
                fa: "روی «ساخت PDF» بزنید و در پنجرهٔ چاپ «ذخیره به‌صورت PDF» را انتخاب کنید.",
                en: "Select Make PDF, then choose Save as PDF in the print dialog.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چطور Markdown را به PDF تبدیل کنم؟",
                    en: "How do I convert Markdown to PDF?",
                },
                answer: {
                    fa: "متن Markdown را در ویرایشگر بنویسید یا بچسبانید، قلم و برگه را انتخاب کنید و «ساخت PDF» را بزنید. در پنجرهٔ چاپ «ذخیره به‌صورت PDF» را انتخاب کنید.",
                    en: "Paste your Markdown into the editor, pick a font and page size, and select Make PDF. In the print dialog, choose Save as PDF.",
                },
            },
            {
                question: {
                    fa: "می‌توانم قلم PDF را عوض کنم؟",
                    en: "Can I change the font in the PDF?",
                },
                answer: {
                    fa: "بله. برای متن، سرتیترها و کد جداگانه قلم انتخاب کنید. ده قلم Google Fonts در دسترس است و چند تا از آن‌ها فارسی را پشتیبانی می‌کنند. آوردن قلم دلخواه هنوز ممکن نیست.",
                    en: "Yes. Choose separate fonts for body text, headings, and code from ten Google Fonts. Several support Persian. You can't upload your own font yet.",
                },
            },
            {
                question: {
                    fa: "آیا متن فارسی درست چاپ می‌شود؟",
                    en: "Does it work with Persian text?",
                },
                answer: {
                    fa: "بله. حروف فارسی درست به هم می‌چسبند و جهت هر بند جداگانه تشخیص داده می‌شود. اگر بخواهید، جهت کل متن را روی راست‌به‌چپ یا چپ‌به‌راست بگذارید.",
                    en: "Yes. Persian and Arabic letters join correctly, and each paragraph sets its own direction. You can also force right to left or left to right.",
                },
            },
            {
                question: {
                    fa: "چطور برگهٔ جدید شروع کنم؟",
                    en: "How do I add a page break?",
                },
                answer: {
                    fa: "در یک خط جدا بنویسید <!-- pagebreak --> یا \\pagebreak. متن بعد از آن از برگهٔ بعد شروع می‌شود و خود این خط در PDF دیده نمی‌شود.",
                    en: "Write <!-- pagebreak --> or \\pagebreak on a line by itself. The text after it starts on the next page, and the line doesn't show in the PDF.",
                },
            },
            {
                question: {
                    fa: "فایل من آپلود می‌شود؟",
                    en: "Is my file uploaded anywhere?",
                },
                answer: {
                    fa: "نه. همه‌چیز در مرورگر شما انجام می‌شود و قلم‌ها هم از خود این سایت بارگیری می‌شوند.",
                    en: "No. Everything happens in your browser, and the fonts load from this site.",
                },
            },
            {
                question: {
                    fa: "چرا می‌توانم متن PDF را انتخاب و کپی کنم؟",
                    en: "Why can I select and copy the text in the PDF?",
                },
                answer: {
                    fa: "چون متن به تصویر تبدیل نمی‌شود. جستجو و کپی در PDF کار می‌کند.",
                    en: "The text is real text, not a picture, so search and copy work in the PDF.",
                },
            },
        ],
    },
};

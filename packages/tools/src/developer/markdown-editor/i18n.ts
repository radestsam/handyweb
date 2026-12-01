import type { LocalizedText } from "@handyweb/core";

export const strings = {
    markdown: { fa: "Markdown", en: "Markdown" },
    preview: { fa: "پیش‌نمایش", en: "Preview" },
    rtl: { fa: "راست‌به‌چپ", en: "Right to left" },
    copyHtml: { fa: "کپی HTML", en: "Copy HTML" },
    downloadHtml: { fa: "دانلود HTML", en: "Download HTML" },
    downloadPdf: { fa: "دانلود PDF", en: "Download PDF" },
    makingPdf: { fa: "در حال ساخت PDF…", en: "Making the PDF…" },
    downloadMd: { fa: "دانلود Markdown", en: "Download Markdown" },
    note: {
        fa: "خروجی پاک‌سازی می‌شود: اسکریپت و پیوندهای javascript: برداشته می‌شوند. تصویرهای اینترنتی در پیش‌نمایش بارگیری نمی‌شوند. PDF متن پیش‌نمایش را بدون قالب‌بندی روی برگه‌ها می‌گذارد و متن آن به شکل تصویر است، پس جستجوپذیر نیست.",
        en: "The output is sanitized: scripts and javascript: links are removed. Internet images do not load in the preview. The PDF holds the text of the preview as plain pages (no styling), drawn as pictures, so it cannot be searched.",
    },
} as const satisfies Record<string, LocalizedText>;

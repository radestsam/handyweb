import type { LocalizedText } from "@handyweb/core";

export const strings = {
    markdown: { fa: "متن Markdown", en: "Markdown text" },
    placeholder: {
        fa: "# عنوان\n\nمتن **پررنگ** و *کج* بنویسید یا Markdown را اینجا بچسبانید.\n\n- مورد نخست\n- مورد دوم",
        en: "# Title\n\nWrite **bold** and *italic* text, or paste Markdown here.\n\n- First item\n- Second item",
    },
    direction: { fa: "جهت متن", en: "Text direction" },
    auto: { fa: "خودکار برای هر پاراگراف", en: "Automatic for each paragraph" },
    rtl: { fa: "راست به چپ", en: "Right to left" },
    ltr: { fa: "چپ به راست", en: "Left to right" },
    apply: { fa: "ساخت فایل DOCX", en: "Make DOCX file" },
    download: { fa: "دانلود DOCX", en: "Download DOCX" },
    result: { fa: "فایل DOCX ساخته‌شده", en: "DOCX file made" },
    images: {
        fa: "تصویر در متن بود و به‌جای آن نوشتهٔ جایگزین گذاشته شد.",
        en: "pictures in the text were replaced by their alt text.",
    },
    note: {
        fa: "تصویر، فرمول، پاورقی و HTML خام در فایل نمی‌آید. فایل شامل نام نویسنده یا تاریخ نیست.",
        en: "Pictures, formulas, footnotes, and raw HTML are not carried over. The file holds no author name or date.",
    },
} as const satisfies Record<string, LocalizedText>;

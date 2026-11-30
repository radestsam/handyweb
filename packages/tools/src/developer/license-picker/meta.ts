import type { ToolDefinition } from "@handyweb/core";

export const licensePickerMeta: ToolDefinition = {
    id: "license-picker",
    slug: "license-picker",
    aliases: ["choose-a-license", "open-source-license-picker", "license-generator"],
    category: "developer",
    alsoIn: [],
    related: [],
    tags: ["license", "open-source", "mit", "gpl"],
    title: { fa: "انتخاب مجوز متن‌باز", en: "Open Source License Picker" },
    seoTitle: {
        fa: "انتخاب مجوز متن‌باز و ساخت فایل LICENSE",
        en: "Open Source License Picker and LICENSE File",
    },
    description: {
        fa: "نمی‌دانید MIT، Apache یا GPL؟ به چند پرسش ساده پاسخ دهید تا مجوزهای مناسب را ببینید، و فایل LICENSE را با نام خود بسازید.",
        en: "Not sure between MIT, Apache, and GPL? Answer a few simple questions to see the licenses that fit, and make a LICENSE file with your name.",
    },
    keywords: {
        fa: ["انتخاب مجوز", "مجوز متن باز", "فرق mit و gpl", "فایل license"],
        en: [
            "choose a license",
            "open source license picker",
            "mit vs gpl",
            "mit vs apache",
            "license file generator",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["structured"],
    outputKinds: ["text", "file"],
    limitations: {
        fa: "مشاوره حقوقی نیست. ده مجوز رایج را پوشش می‌دهد. متن بلند Apache، MPL و GNU در صفحه نیست؛ پیوند متن رسمی SPDX آمده است.",
        en: "This is not legal advice. It covers ten common licenses. The long texts of Apache, MPL, and GNU licenses are not on the page; a link to the official SPDX text is.",
    },
    guide: {
        steps: [
            { fa: "به پرسش‌ها پاسخ دهید.", en: "Answer the questions." },
            { fa: "یکی از مجوزهای جور را برگزینید.", en: "Choose one of the licenses that fit." },
            {
                fa: "سال و نام را بنویسید و LICENSE را دانلود کنید.",
                en: "Type the year and the name, and download LICENSE.",
            },
        ],
        faq: [
            {
                question: { fa: "MIT با GPL چه فرقی دارد؟", en: "How is MIT different from GPL?" },
                answer: {
                    fa: "MIT تقریبا هر کاربردی را با نگه داشتن نام می‌پذیرد. GPL می‌خواهد هر نسخه تغییریافته‌ای که پخش می‌شود، با همان مجوز و با کد منبع پخش شود.",
                    en: "MIT allows almost any use if the notice stays. GPL asks that every changed version that is shared comes with its source under the same license.",
                },
            },
        ],
    },
    example: "Sara Ahmadi",
};

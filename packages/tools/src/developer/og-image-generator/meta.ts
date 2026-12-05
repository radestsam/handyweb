import type { ToolDefinition } from "@handyweb/core";

export const ogImageGeneratorMeta: ToolDefinition = {
    id: "og-image-generator",
    slug: "og-image-generator",
    aliases: ["social-preview-image", "open-graph-image-generator", "share-image-maker"],
    category: "developer",
    alsoIn: [],
    related: ["image-resize", "image-compressor"],
    tags: ["seo", "open-graph", "social", "image", "canvas"],
    title: { fa: "ساخت تصویر Open Graph", en: "OG Image Generator" },
    seoTitle: {
        fa: "ساخت تصویر Open Graph برای اشتراک‌گذاری لینک",
        en: "OG Image Generator for Social Previews",
    },
    description: {
        fa: "با عنوان، زیرعنوان و نام سایت یک تصویر پیش‌نمایش اشتراک‌گذاری بسازید و PNG بگیرید. متن فارسی و انگلیسی درست رسم می‌شود.",
        en: "Make a social preview image from a title, a subtitle, and a site name, and download it as PNG. Persian and English text are drawn correctly.",
    },
    keywords: {
        fa: ["ساخت تصویر og", "تصویر اشتراک‌گذاری", "تصویر پیش‌نمایش لینک", "og image"],
        en: ["og image generator", "open graph image", "social share image", "link preview image"],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["structured"],
    outputKinds: ["image", "file"],
    limitations: {
        fa: "تصویر فقط از متن و رنگ ساخته می‌شود و عکس یا لوگو اضافه نمی‌شود. اگر عنوان خیلی بلند باشد، پس از سه خط بریده می‌شود. شبکه‌های اجتماعی ممکن است تصویر را کوچک یا برش دهند.",
        en: "The image is made from text and color only. It has no photo or logo. A very long title is cut after three lines. Social networks may shrink or crop the image.",
    },
    guide: {
        steps: [
            { fa: "عنوان و زیرعنوان را بنویسید.", en: "Type the title and the subtitle." },
            {
                fa: "اندازه، قالب و رنگ‌ها را انتخاب کنید و هشدار خوانایی را ببینید.",
                en: "Pick the size, the style, and the colors, and check the readability warning.",
            },
            {
                fa: "PNG را دانلود کنید و نشانی آن را در og:image بنویسید.",
                en: "Download the PNG, and put its URL in og:image.",
            },
        ],
        faq: [
            {
                question: { fa: "اندازه مناسب چیست؟", en: "What size is best?" },
                answer: {
                    fa: "۱۲۰۰×۶۳۰ برای فیسبوک، لینکدین و بیشتر شبکه‌ها مناسب است. برای کارت بزرگ توییتر هم کار می‌کند.",
                    en: "1200×630 works for Facebook, LinkedIn, and most networks. It also works for the large Twitter card.",
                },
            },
            {
                question: { fa: "تصویر باید کجا باشد؟", en: "Where must the image be hosted?" },
                answer: {
                    fa: "روی سایت خودتان با نشانی کامل https. ابزار تصویر را جایی بارگذاری نمی‌کند.",
                    en: "On your own site, with a full https URL. The tool does not upload the image anywhere.",
                },
            },
        ],
    },
    example: "HandyWeb Tools",
};

import type { ToolDefinition } from "@handyweb/core";

export const imageCollageMeta: ToolDefinition = {
    id: "image-collage",
    slug: "image-collage",
    aliases: ["collage-maker", "photo-collage", "photo-grid-maker"],
    category: "image",
    alsoIn: [],
    related: ["image-resize", "image-crop", "image-compressor"],
    tags: ["image", "collage", "grid", "photo"],
    title: { fa: "ساخت کلاژ عکس", en: "Image Collage Maker" },
    seoTitle: {
        fa: "ساخت کلاژ عکس آنلاین بی‌بارگذاری",
        en: "Image Collage Maker: Photo Grid Online",
    },
    description: {
        fa: "چند عکس را در یک جدول با فاصله، نسبت و رنگ پس‌زمینه دلخواه کنار هم بگذارید و کلاژ را به JPEG، PNG یا WebP دانلود کنید.",
        en: "Put several photos in a grid with the gap, cell ratio, and background color you choose, and download the collage as JPEG, PNG, or WebP.",
    },
    keywords: {
        fa: ["ساخت کلاژ", "کلاژ عکس", "چسباندن عکس‌ها کنار هم"],
        en: ["collage maker", "photo collage", "photo grid maker", "combine images"],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["image"],
    outputKinds: ["image", "file"],
    limits: { maxFileBytes: 50_000_000 },
    limitations: {
        fa: "تا ۳۶ تصویر در یک جدول با خانه‌های هم‌اندازه. اندازه خروجی تا ۱۶.۷ مگاپیکسل. خروجی فراداده ندارد.",
        en: "Up to 36 images in a grid of equal cells. The output is up to 16.7 megapixels. The output has no metadata.",
    },
    guide: {
        steps: [
            {
                fa: "عکس‌ها را برگزینید و ترتیب آن‌ها را درست کنید.",
                en: "Choose the photos, and put them in order.",
            },
            {
                fa: "ستون‌ها، نسبت، فاصله و رنگ را برگزینید.",
                en: "Choose the columns, the ratio, the gap, and the color.",
            },
            { fa: "کلاژ را بسازید و دانلود کنید.", en: "Make the collage, and download it." },
        ],
        faq: [
            {
                question: { fa: "عکس‌های من بارگذاری می‌شوند؟", en: "Are my photos uploaded?" },
                answer: {
                    fa: "نه. کلاژ با canvas در مرورگر شما ساخته می‌شود.",
                    en: "No. The collage is made with a canvas in your browser.",
                },
            },
        ],
    },
};

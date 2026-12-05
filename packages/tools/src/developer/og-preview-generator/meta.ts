import type { ToolDefinition } from "@handyweb/core";

export const ogPreviewGeneratorMeta: ToolDefinition = {
    id: "og-preview-generator",
    slug: "og-preview-generator",
    aliases: ["open-graph-preview", "social-share-preview", "link-preview", "twitter-card-preview"],
    category: "developer",
    alsoIn: [],
    related: ["url-parser"],
    tags: ["seo", "open-graph", "twitter-card", "preview", "social"],
    title: { fa: "پیش‌نمایش Open Graph", en: "Open Graph Preview" },
    seoTitle: {
        fa: "پیش‌نمایش Open Graph و Twitter Card از کد HTML",
        en: "Open Graph Preview for Link Cards",
    },
    description: {
        fa: "تگ‌های Open Graph و Twitter Card یا کد HTML صفحه را بچسبانید و ببینید لینک در شبکه‌های اجتماعی چگونه نشان داده می‌شود. تگ‌های ناقص هشدار می‌دهند.",
        en: "Paste Open Graph and Twitter Card tags, or the HTML of a page, and see how a shared link may look. Missing tags get a warning.",
    },
    keywords: {
        fa: [
            "پیش‌نمایش open graph",
            "پیش‌نمایش لینک",
            "تست og tags",
            "پیش‌نمایش لینک تلگرام",
            "پیش‌نمایش توییتر کارت",
        ],
        en: [
            "open graph preview",
            "og preview",
            "og tag tester",
            "social share preview",
            "twitter card preview",
        ],
    },
    presets: [],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["text"],
    outputKinds: ["structured", "text"],
    limitations: {
        fa: "ابزار نشانی را از وب نمی‌گیرد، پس باید کد را بچسبانید. تصویر باز نمی‌شود و فقط نشانی آن دیده می‌شود، تا نشانی شما به جایی فرستاده نشود. نمایش واقعی در هر شبکه اجتماعی ممکن است فرق کند.",
        en: "The tool does not fetch a URL, so paste the code. The image is not opened, and only its address is shown, so the address goes nowhere. The real display in each social network may differ.",
    },
    guide: {
        steps: [
            {
                fa: "تگ‌های meta یا کد HTML صفحه را بچسبانید.",
                en: "Paste the meta tags or the HTML of the page.",
            },
            { fa: "پیش‌نمایش‌ها و هشدارها را بخوانید.", en: "Read the previews and the warnings." },
            {
                fa: "تگ‌ها را اصلاح کنید. با «ساخت متاتگ‌های سئو» می‌توانید کد درست بسازید.",
                en: "Fix the tags. The Meta Tag Generator can write correct code.",
            },
        ],
        faq: [
            {
                question: { fa: "چرا تصویر نشان داده نمی‌شود؟", en: "Why is the image not shown?" },
                answer: {
                    fa: "برای حفظ حریم خصوصی، ابزار هیچ نشانی را باز نمی‌کند. تصویر باید نشانی کامل با https داشته باشد و در شبکه اجتماعی خودتان آن را بررسی کنید.",
                    en: "To protect your privacy, the tool opens no URL. The image needs a full https URL, and you check it in the social network itself.",
                },
            },
            {
                question: {
                    fa: "اگر تگ توییتر نباشد چه می‌شود؟",
                    en: "What if there are no Twitter tags?",
                },
                answer: {
                    fa: "توییتر (X) به تگ‌های Open Graph برمی‌گردد، ولی twitter:card را باید بنویسید تا نوع کارت مشخص شود.",
                    en: "Twitter (X) falls back to the Open Graph tags, but you still need twitter:card to set the card type.",
                },
            },
        ],
    },
    example:
        '<meta property="og:title" content="HandyWeb Tools"><meta property="og:description" content="Free tools that run on your device."><meta property="og:url" content="https://handyweb.ir/en/">',
};

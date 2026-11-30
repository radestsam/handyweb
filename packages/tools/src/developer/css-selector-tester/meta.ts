import type { ToolDefinition } from "@handyweb/core";

export const cssSelectorTesterMeta: ToolDefinition = {
    id: "css-selector-tester",
    slug: "css-selector-tester",
    aliases: ["css-selector", "queryselector-tester", "css-specificity-calculator"],
    category: "developer",
    alsoIn: [],
    related: ["html-formatter", "css-formatter"],
    tags: ["css", "selector", "html", "specificity"],
    title: { fa: "آزمون سلکتور CSS", en: "CSS Selector Tester" },
    seoTitle: {
        fa: "آزمون سلکتور CSS و محاسبه specificity",
        en: "CSS Selector Tester and Specificity Calculator",
    },
    description: {
        fa: "سلکتور CSS را روی HTML امتحان کنید، عنصرهای انتخاب‌شده را ببینید و specificity هر سلکتور را بفهمید. اسکریپت‌های HTML اجرا نمی‌شوند.",
        en: "Test a CSS selector on HTML, see the elements it selects, and find out the specificity of each selector. Scripts in the HTML do not run.",
    },
    keywords: {
        fa: ["تست سلکتور css", "سلکتور css", "محاسبه specificity", "queryselector"],
        en: [
            "css selector tester",
            "css specificity calculator",
            "test css selector online",
            "queryselectorall tester",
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
    outputKinds: ["structured"],
    limits: { maxInputBytes: 5_000_000 },
    limitations: {
        fa: "گزینشگرها با موتور خود مرورگر اجرا می‌شوند، پس پشتیبانی :has() و مانند آن به مرورگر بستگی دارد. شبه‌کلاس‌هایی مانند :hover در سند بی‌اثر هرگز برابر نمی‌شوند. تا ۵۰۰ عنصر نشان داده می‌شود.",
        en: "Selectors run with the browser's own engine, so support for :has() and similar depends on the browser. Pseudo-classes such as :hover never match in an inert document. Up to 500 elements are shown.",
    },
    guide: {
        steps: [
            { fa: "HTML را بچسبانید.", en: "Paste the HTML." },
            { fa: "گزینشگر را بنویسید.", en: "Type the selector." },
            {
                fa: "عنصرهای یافته و specificity را بخوانید.",
                en: "Read the matching elements and the specificity.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "اسکریپت‌های HTML من اجرا می‌شوند؟",
                    en: "Do the scripts in my HTML run?",
                },
                answer: {
                    fa: "نه. HTML با DOMParser در سندی جدا خوانده می‌شود که اسکریپت اجرا نمی‌کند و چیزی بارگیری نمی‌کند.",
                    en: "No. The HTML is read with DOMParser into a separate document that runs no scripts and loads nothing.",
                },
            },
        ],
    },
    example: '<ul><li class="item">One</li><li class="item done">Two</li></ul>',
};

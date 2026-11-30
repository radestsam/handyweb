import type { LocalizedText } from "@handyweb/core";

export const strings = {
    url: { fa: "نشانی صفحه یا ویدیو", en: "Page or video URL" },
    title: { fa: "عنوان (برای صفحه‌خوان)", en: "Title (for screen readers)" },
    responsive: {
        fa: "اندازه واکنش‌گرا (پهنای کامل با نسبت ثابت)",
        en: "Responsive size (full width with a fixed ratio)",
    },
    ratio: { fa: "نسبت (پهنا / بلندا)", en: "Ratio (width / height)" },
    width: { fa: "پهنا (پیکسل)", en: "Width (px)" },
    height: { fa: "بلندا (پیکسل)", en: "Height (px)" },
    lazy: { fa: "بارگذاری تنبل (loading=lazy)", en: "Lazy loading" },
    sandbox: { fa: "sandbox (محدود کردن صفحه درونی)", en: "Sandbox (limit the embedded page)" },
    flags: { fa: "مجوزهای sandbox", en: "Sandbox permissions" },
    flagsNote: {
        fa: "allow-scripts همراه allow-same-origin برای صفحه‌ای از دامنه خود شما sandbox را بی‌اثر می‌کند.",
        en: "allow-scripts with allow-same-origin removes the sandbox for a page from your own domain.",
    },
    permissions: { fa: "دسترسی‌ها (allow)", en: "Permissions (allow)" },
    needUrl: { fa: "نشانی را بنویسید.", en: "Type the URL." },
    note: {
        fa: "پیوندهای YouTube به youtube-nocookie.com و پیوندهای آپارات به نشانی embed تبدیل می‌شوند. ابزار نشانی را باز نمی‌کند، پس پیش‌نمایش ندارد.",
        en: "YouTube links become youtube-nocookie.com embeds, and Aparat links become embed links. The tool does not open the URL, so there is no preview.",
    },
} as const satisfies Record<string, LocalizedText>;

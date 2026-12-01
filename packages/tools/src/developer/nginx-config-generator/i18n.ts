import type { LocalizedText } from "@handyweb/core";

export const strings = {
    mode: { fa: "نوع سایت", en: "Site type" },
    static: { fa: "سایت ایستا", en: "Static site" },
    spa: { fa: "اپ تک‌صفحه‌ای (SPA)", en: "Single-page app" },
    proxy: { fa: "پراکسی معکوس", en: "Reverse proxy" },
    domain: { fa: "دامنه", en: "Domain" },
    root: { fa: "پوشه فایل‌ها", en: "Files folder" },
    upstream: { fa: "نشانی برنامه پشتی", en: "Upstream address" },
    bodySize: { fa: "بیشینه اندازه بارگذاری (مگابایت)", en: "Upload limit (MB)" },
    https: { fa: "HTTPS با گواهی Let's Encrypt", en: "HTTPS with a Let's Encrypt certificate" },
    www: {
        fa: "پاسخ به www و هدایت به دامنه اصلی",
        en: "Answer www and redirect it to the main name",
    },
    gzip: { fa: "فشرده‌سازی gzip", en: "gzip compression" },
    headers: { fa: "سرآیندهای امنیتی", en: "Security headers" },
    cache: { fa: "کش ۳۰ روزه فایل‌های ایستا", en: "Cache static files for 30 days" },
    needDomain: { fa: "دامنه را بنویسید.", en: "Type the domain." },
    note: {
        fa: "پیش از بارگذاری دوباره، nginx -t را اجرا کنید. مسیر گواهی‌ها همان مسیر certbot است.",
        en: "Run nginx -t before you reload nginx. The certificate paths are the ones that certbot uses.",
    },
} as const satisfies Record<string, LocalizedText>;

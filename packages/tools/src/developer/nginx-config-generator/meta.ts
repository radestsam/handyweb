import type { ToolDefinition } from "@handyweb/core";

export const nginxConfigGeneratorMeta: ToolDefinition = {
    id: "nginx-config-generator",
    slug: "nginx-config-generator",
    aliases: ["nginx-config", "nginx-generator", "nginx-reverse-proxy-config"],
    category: "developer",
    alsoIn: ["network"],
    related: ["http-header-parser"],
    tags: ["nginx", "server", "config", "https", "proxy"],
    title: { fa: "ساخت کانفیگ nginx", en: "Nginx Config Generator" },
    seoTitle: {
        fa: "ساخت کانفیگ nginx با HTTPS و ریورس پراکسی",
        en: "Nginx Config Generator: HTTPS and Proxy",
    },
    description: {
        fa: "کانفیگ nginx برای سایت استاتیک، اپ React و Vue یا ریورس پراکسی بسازید؛ با HTTPS، ریدایرکت www، gzip، کش و هدرهای امنیتی.",
        en: "Create an nginx config for a static site, a React or Vue app, or a reverse proxy, with HTTPS, www redirect, gzip, caching, and security headers.",
    },
    keywords: {
        fa: ["کانفیگ nginx", "ریورس پراکسی nginx", "تنظیم https در nginx"],
        en: [
            "nginx config generator",
            "nginx reverse proxy config",
            "nginx https config",
            "nginx config for react",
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
        fa: "برای nginx نسخه ۱.۲۵ یا تازه‌تر (دستور http2 on). گواهی را خودتان با certbot بگیرید. ابزار به سرور شما وصل نمی‌شود.",
        en: "For nginx 1.25 or later (the http2 on directive). Get the certificate yourself with certbot. The tool does not connect to your server.",
    },
    guide: {
        steps: [
            { fa: "نوع سایت و دامنه را برگزینید.", en: "Choose the site type and the domain." },
            { fa: "گزینه‌ها را برگزینید.", en: "Choose the options." },
            {
                fa: "فایل را در /etc/nginx/conf.d/ بگذارید، nginx -t را اجرا کنید و nginx را دوباره بارگذاری کنید.",
                en: "Put the file in /etc/nginx/conf.d/, run nginx -t, and reload nginx.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "SPA چه فرقی با سایت ایستا دارد؟",
                    en: "How is an SPA different from a static site?",
                },
                answer: {
                    fa: "در SPA هر مسیری که فایل ندارد به index.html می‌رود تا مسیریاب جاوااسکریپت آن را بخواند. در سایت ایستا چنین مسیری 404 می‌دهد.",
                    en: "In an SPA, a path without a file goes to index.html so the JavaScript router can read it. In a static site, such a path gives 404.",
                },
            },
        ],
    },
    example: "handyweb.ir",
};

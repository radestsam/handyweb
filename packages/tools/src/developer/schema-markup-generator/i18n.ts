import type { LocalizedText } from "@handyweb/core";
import type { SchemaType, WarningCode } from "./logic";

export const strings = {
    type: { fa: "نوع داده", en: "Type of data" },
    output: { fa: "JSON-LD", en: "JSON-LD" },
    requiredMark: { fa: "(لازم)", en: "(required)" },
    needFields: {
        fa: "فیلدهای لازم را پر کنید.",
        en: "Fill the required fields.",
    },
} as const satisfies Record<string, LocalizedText>;

export const typeLabels: Record<SchemaType, LocalizedText> = {
    Organization: { fa: "سازمان", en: "Organization" },
    WebSite: { fa: "وب‌سایت", en: "Website" },
    Article: { fa: "مقاله", en: "Article" },
    Product: { fa: "محصول", en: "Product" },
    FAQPage: { fa: "پرسش‌های متداول", en: "FAQ page" },
    BreadcrumbList: { fa: "مسیر صفحه (breadcrumb)", en: "Breadcrumb trail" },
};

export const fieldLabels: Record<string, LocalizedText> = {
    name: { fa: "نام", en: "Name" },
    url: { fa: "نشانی (URL)", en: "URL" },
    logo: { fa: "نشانی لوگو", en: "Logo URL" },
    sameAs: {
        fa: "نشانی پروفایل‌ها (هر خط یکی)",
        en: "Profile URLs (one on each line)",
    },
    inLanguage: { fa: "زبان (مثل fa یا en)", en: "Language (such as fa or en)" },
    headline: { fa: "عنوان مقاله", en: "Headline" },
    description: { fa: "توضیح", en: "Description" },
    image: { fa: "نشانی تصویر", en: "Image URL" },
    authorName: { fa: "نام نویسنده", en: "Author name" },
    publisherName: { fa: "نام ناشر", en: "Publisher name" },
    datePublished: { fa: "تاریخ انتشار (2026-12-01)", en: "Date published (2026-12-01)" },
    dateModified: { fa: "تاریخ ویرایش (2026-12-01)", en: "Date modified (2026-12-01)" },
    sku: { fa: "کد کالا (SKU)", en: "SKU" },
    brand: { fa: "برند", en: "Brand" },
    price: { fa: "قیمت (فقط عدد)", en: "Price (number only)" },
    currency: { fa: "واحد پول (مثل USD)", en: "Currency (such as USD)" },
    availability: { fa: "موجودی", en: "Availability" },
    faq: {
        fa: "پرسش و پاسخ: خط اول پرسش، خط‌های بعد پاسخ؛ بین هر دو مورد یک خط خالی",
        en: "Questions: first line is the question, next lines are the answer, blank line between items",
    },
    crumbs: {
        fa: "مسیر: هر خط «نام | نشانی»؛ نشانی مورد آخر می‌تواند خالی باشد",
        en: "Trail: one item on each line as “Name | URL”; the last URL may be empty",
    },
};

export const availabilityLabels: Record<string, LocalizedText> = {
    InStock: { fa: "موجود", en: "In stock" },
    OutOfStock: { fa: "ناموجود", en: "Out of stock" },
    PreOrder: { fa: "پیش‌سفارش", en: "Pre-order" },
};

export const warningLabels: Record<WarningCode, LocalizedText> = {
    missing: { fa: "این فیلد لازم است:", en: "This field is needed:" },
    "bad-url": {
        fa: "نشانی باید کامل باشد و با http یا https شروع شود:",
        en: "The URL must be a full URL that starts with http or https:",
    },
    "bad-date": {
        fa: "تاریخ باید به شکل 2026-12-01 یا 2026-12-01T10:30:00+03:30 باشد:",
        en: "The date must look like 2026-12-01 or 2026-12-01T10:30:00+03:30:",
    },
    "bad-price": { fa: "قیمت باید عدد باشد:", en: "The price must be a number:" },
    "bad-currency": {
        fa: "واحد پول باید سه حرف بزرگ باشد (مثل USD):",
        en: "The currency must be three capital letters (such as USD):",
    },
    "faq-incomplete": {
        fa: "یکی از پرسش‌ها پاسخ ندارد:",
        en: "One question has no answer:",
    },
    "crumb-format": {
        fa: "هر مورد به «نام | نشانی کامل» نیاز دارد (جز مورد آخر):",
        en: "Each item needs “Name | full URL” (except the last item):",
    },
};

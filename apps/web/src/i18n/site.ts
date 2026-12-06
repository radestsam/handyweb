import type { Locale } from "@handyweb/core";

/*
 * The strings of the site chrome. Each tool keeps its own strings in its
 * i18n.ts. The English dictionary has the type of the Persian one, so a key
 * that is missing in one language fails the type check.
 */
const fa = {
    "site.name": "HandyWeb",
    "site.tagline": "ابزارهای کاربردی وب، روی دستگاه خود شما",
    "site.description":
        "ابزارهای آنلاین رایگان و متن‌باز که در مرورگر خودتان کار می‌کنند: تبدیل تاریخ شمسی، Base64، هش فایل و یکسان‌سازی متن فارسی.",
    "nav.home": "خانه",
    "nav.tools": "همه ابزارها",
    "nav.categories": "دسته‌ها",
    "nav.about": "درباره",
    "nav.privacy": "حریم خصوصی",
    "nav.opensource": "متن‌باز",
    "nav.contribute": "همکاری",
    "nav.skip": "رفتن به بخش اصلی",
    "nav.breadcrumbs": "جایگاه این برگه",
    "lang.switch": "English",
    "lang.switchLabel": "زبان دیگر",
    "theme.label": "پوسته",
    "theme.system": "همانند دستگاه",
    "theme.light": "روشن",
    "theme.dark": "تیره",
    "nav.main": "منوی اصلی",
    "nav.footer": "پیوندهای پایین برگه",
    "nav.source": "گیت‌هاب",
    "footer.local": "ابزارها روی دستگاه خودتان کار می‌کنند و ورودی آن‌ها به بیرون فرستاده نمی‌شود.",
    "theme.button": "گزینش پوسته",
    "footer.creditBefore": "طراحی، توسعه و نگهداری با ",
    "footer.creditName": "حسام راد",
    "footer.release": "نسخه",
    "nav.toolsShort": "ابزارها",
    "nav.tabs": "پیمایش اصلی",
    "sidebar.label": "فهرست ابزارها",
    "sidebar.filter": "پالایش فهرست ابزارها",
    "sidebar.placeholder": "نام ابزار",
    "sidebar.empty": "ابزاری با این نام نیست.",
    "sidebar.close": "بستن فهرست ابزارها",
    "sidebar.open": "باز کردن فهرست ابزارها",
    "sidebar.category": "همه ابزارهای این دسته",
    "tool.new": "جدید",
    "bookmark.add": "نشان کردن",
    "bookmark.on": "نشان شده",
    "bookmark.added": "این ابزار نشان شد.",
    "bookmark.removed": "نشان این ابزار برداشته شد.",
    "bookmark.title": "ابزارهای نشان‌شده",
    "about.title": "درباره HandyWeb",
    "about.body":
        "HandyWeb دسته‌ای از ابزارهای ساده و کاربردی است که همه در مرورگر خودتان کار می‌کنند.",
    "redirect.title": "HandyWeb",
    "redirect.body": "رفتن به برگه فارسی",
} as const;

type Messages = { readonly [K in keyof typeof fa]: string };

const en: Messages = {
    "site.name": "HandyWeb",
    "site.tagline": "Handy web tools that run on your own device",
    "site.description":
        "A free, open-source collection of online tools that run in your browser: Persian date conversion, word counting, image compression, PDF, and more.",
    "nav.home": "Home",
    "nav.tools": "All Tools",
    "nav.categories": "Categories",
    "nav.about": "About",
    "nav.privacy": "Privacy",
    "nav.opensource": "Open Source",
    "nav.contribute": "Contribute",
    "nav.skip": "Skip to main content",
    "nav.breadcrumbs": "Breadcrumbs",
    "lang.switch": "فارسی",
    "lang.switchLabel": "Change the language",
    "theme.label": "Theme",
    "theme.system": "System",
    "theme.light": "Light",
    "theme.dark": "Dark",
    "nav.main": "Main menu",
    "nav.footer": "Footer links",
    "nav.source": "GitHub",
    "footer.local":
        "The tools run on your device, and what you put in them is never sent anywhere.",
    "theme.button": "Change the theme",
    "footer.creditBefore": "Designed, built, and maintained by ",
    "footer.creditName": "Hesam Rad",
    "footer.release": "Release",
    "nav.toolsShort": "Tools",
    "nav.tabs": "Main navigation",
    "sidebar.label": "Tool list",
    "sidebar.filter": "Filter the tool list",
    "sidebar.placeholder": "Tool name",
    "sidebar.empty": "No tool has this name.",
    "sidebar.close": "Close the tool list",
    "sidebar.open": "Open the tool list",
    "sidebar.category": "All tools in this category",
    "tool.new": "New",
    "bookmark.add": "Bookmark",
    "bookmark.on": "Bookmarked",
    "bookmark.added": "This tool is bookmarked.",
    "bookmark.removed": "This tool is no longer bookmarked.",
    "bookmark.title": "Bookmarked Tools",
    "about.title": "About HandyWeb",
    "about.body":
        "HandyWeb is a collection of simple, useful tools that run entirely in your browser.",
    "redirect.title": "HandyWeb",
    "redirect.body": "Redirecting to the Persian version",
};

const DICTIONARIES: Readonly<Record<Locale, Messages>> = { fa, en };

export type MessageKey = keyof Messages;

/** Returns the translate function of one locale. */
export function useTranslations(locale: Locale): (key: MessageKey) => string {
    const messages = DICTIONARIES[locale];
    return (key) => messages[key];
}

import type { Locale } from "@handyweb/core";
import type { FEATURED } from "./tools";

/*
 * The title and the short description of each popular tool on the home page.
 * The words follow what people type in a search box, so they can differ from
 * the title in the tool metadata. They are used on the home page only.
 * The type makes the build fail when a tool of the list has no entry.
 */
export const HOME_COPY: Record<
    (typeof FEATURED)[number],
    Record<Locale, { title: string; description: string }>
> = {
    "jalali-converter": {
        fa: {
            title: "تبدیل تاریخ شمسی به میلادی",
            description: "تاریخ شمسی را به میلادی و میلادی را به شمسی تبدیل کنید، با روز هفته.",
        },
        en: {
            title: "Jalali to Gregorian Date Converter",
            description:
                "Convert a Persian (Jalali) date to Gregorian and back, with the day of the week.",
        },
    },
    "pdf-merge": {
        fa: {
            title: "ترکیب فایل‌های PDF",
            description: "چند فایل PDF را به ترتیب دلخواه در یک فایل ترکیب کنید.",
        },
        en: {
            title: "Merge PDF Files",
            description: "Combine several PDFs into one file, in the order you choose.",
        },
    },
    "pdf-compress": {
        fa: {
            title: "کم کردن حجم PDF",
            description: "حجم فایل PDF را کم کنید، بدون آپلود آن.",
        },
        en: {
            title: "Compress PDF",
            description: "Make a PDF file smaller without uploading it.",
        },
    },
    "image-compressor": {
        fa: {
            title: "کم کردن حجم عکس",
            description: "حجم عکس را با کیفیت دلخواه کم کنید و اندازه قبل و بعد را ببینید.",
        },
        en: {
            title: "Compress Images",
            description: "Reduce a photo's file size and see the size before and after.",
        },
    },
    "images-to-pdf": {
        fa: {
            title: "تبدیل عکس به PDF",
            description: "چند عکس JPG، PNG یا WebP را در یک فایل PDF بگذارید.",
        },
        en: {
            title: "Convert Images to PDF",
            description: "Put JPG, PNG, or WebP pictures into one PDF.",
        },
    },
    "pdf-to-images": {
        fa: {
            title: "تبدیل PDF به عکس",
            description: "صفحه‌های PDF را به عکس JPG یا PNG تبدیل کنید.",
        },
        en: {
            title: "Convert PDF to JPG or PNG",
            description: "Turn each PDF page into an image, and download them as a ZIP.",
        },
    },
    "image-resize": {
        fa: {
            title: "تغییر سایز عکس",
            description: "اندازه عکس را با پیکسل یا درصد عوض کنید.",
        },
        en: {
            title: "Resize Images",
            description: "Change the size of a photo in pixels or percent.",
        },
    },
    "image-converter": {
        fa: {
            title: "تبدیل فرمت عکس",
            description: "عکس را بین PNG، JPG و WebP تبدیل کنید.",
        },
        en: {
            title: "Convert Images (PNG, JPG, WebP)",
            description: "Change the format of a picture, for example WebP to PNG.",
        },
    },
    "qr-generator": {
        fa: {
            title: "ساخت کد QR",
            description: "برای لینک یا هر متن کد QR بسازید و PNG یا SVG دانلود کنید.",
        },
        en: {
            title: "QR Code Generator",
            description: "Make a QR code for a link or text, and download it as PNG or SVG.",
        },
    },
    "text-counter": {
        fa: {
            title: "شمارش کلمات و حروف",
            description: "تعداد کلمه، حرف و خط یک متن را بشمارید.",
        },
        en: {
            title: "Word Counter",
            description: "Count the words, characters, and lines in a text.",
        },
    },
    "number-to-words": {
        fa: {
            title: "تبدیل عدد به حروف",
            description: "عدد را به حروف فارسی بنویسید، برای چک و فاکتور، با ریال یا تومان.",
        },
        en: {
            title: "Number to Persian Words",
            description:
                "Write a number in Persian words for cheques and invoices, in Rial or Toman.",
        },
    },
    "percentage-calculator": {
        fa: {
            title: "محاسبه درصد",
            description: "درصد یک عدد و افزایش یا کاهش درصدی را حساب کنید.",
        },
        en: {
            title: "Percentage Calculator",
            description: "Find a percent of a number, or a percent increase or decrease.",
        },
    },
    "password-generator": {
        fa: {
            title: "ساخت رمز عبور قوی",
            description: "رمز عبور تصادفی و قوی بسازید.",
        },
        en: {
            title: "Strong Password Generator",
            description: "Create a random password on your own device.",
        },
    },
    "json-formatter": {
        fa: {
            title: "فرمت کردن JSON",
            description: "JSON را مرتب کنید یا خطاهایش را پیدا کنید.",
        },
        en: {
            title: "JSON Formatter and Validator",
            description: "Format JSON or find its errors, with the line and column.",
        },
    },
    "unit-converter": {
        fa: {
            title: "تبدیل واحد",
            description: "طول، وزن، دما و مساحت را تبدیل کنید، با مثقال و سیر.",
        },
        en: {
            title: "Unit Converter",
            description: "Convert length, weight, temperature, and area, with Iranian units.",
        },
    },
    "persian-normalizer": {
        fa: {
            title: "اصلاح ی و ک عربی در متن فارسی",
            description: "ی و ک عربی را فارسی کنید و نیم‌فاصله‌ها را درست کنید.",
        },
        en: {
            title: "Fix Arabic Letters in Persian Text",
            description: "Change Arabic yeh and kaf to Persian, and clean extra ZWNJ.",
        },
    },
};

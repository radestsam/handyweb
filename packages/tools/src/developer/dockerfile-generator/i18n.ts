import type { LocalizedText } from "@handyweb/core";

export const strings = {
    stack: { fa: "نوع پروژه", en: "Stack" },
    static: { fa: "سایت ایستا (nginx)", en: "Static site (nginx)" },
    version: { fa: "نسخه تصویر پایه", en: "Base image version" },
    port: { fa: "درگاه", en: "Port" },
    start: { fa: "فرمان اجرا", en: "Start command" },
    build: { fa: "فرمان ساخت (اختیاری)", en: "Build command (optional)" },
    output: { fa: "پوشه خروجی ساخت", en: "Build output folder" },
    note: {
        fa: "Dockerfile چندمرحله‌ای است، با کاربر غیرریشه و CMD به شکل exec. پیش از کاربرد، نسخه‌ها و مسیرها را با پروژه خود بسنجید.",
        en: "The Dockerfile uses a multi-stage build, a non-root user, and CMD in exec form. Check the versions and paths against your project before you use it.",
    },
} as const satisfies Record<string, LocalizedText>;

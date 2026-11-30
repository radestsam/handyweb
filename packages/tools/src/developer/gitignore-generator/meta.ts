import type { ToolDefinition } from "@handyweb/core";

export const gitignoreGeneratorMeta: ToolDefinition = {
    id: "gitignore-generator",
    slug: "gitignore-generator",
    aliases: ["gitignore", "gitignore-maker", "create-gitignore"],
    category: "developer",
    alsoIn: [],
    related: [],
    tags: ["git", "gitignore", "repository"],
    title: { fa: "ساخت فایل .gitignore", en: ".gitignore Generator" },
    seoTitle: {
        fa: "ساخت فایل .gitignore برای هر زبان و ویرایشگر",
        en: ".gitignore Generator for Any Language and IDE",
    },
    description: {
        fa: "زبان، فریم‌ورک، ویرایشگر و سیستم‌عامل پروژه را انتخاب کنید و یک فایل .gitignore کامل و بی‌تکرار بگیرید؛ برای Node، Python، Go، Android و بیشتر.",
        en: "Pick your languages, frameworks, editor, and OS, and get one complete .gitignore file without repeated lines, for Node, Python, Go, Android, and more.",
    },
    keywords: {
        fa: [
            "ساخت gitignore",
            "فایل gitignore",
            "gitignore برای node",
            "gitignore پایتون",
            "gitignore اندروید",
        ],
        en: [
            "gitignore generator",
            "create gitignore file",
            "gitignore template",
            "gitignore for node",
            "gitignore for python",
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
    outputKinds: ["text", "file"],
    limitations: {
        fa: "الگوها برای پروژه‌های رایج نوشته شده‌اند و ممکن است برای پروژه شما کم یا زیاد باشند. پیش از کاربرد فایل را بخوانید.",
        en: "The patterns are for common projects, and they can be too many or too few for yours. Read the file before you use it.",
    },
    guide: {
        steps: [
            {
                fa: "زبان‌ها و ابزارهای پروژه را برگزینید.",
                en: "Choose the languages and tools of the project.",
            },
            {
                fa: "در صورت نیاز الگوهای خودتان را بیفزایید.",
                en: "Add your own patterns if necessary.",
            },
            {
                fa: "فایل را کپی یا دانلود کنید و در ریشه مخزن بگذارید.",
                en: "Copy or download the file, and put it in the root of the repository.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "چرا یک فایل ثبت‌شده هنوز در Git است؟",
                    en: "Why is a tracked file still in Git?",
                },
                answer: {
                    fa: ".gitignore تنها فایل‌های تازه را نادیده می‌گیرد. با git rm --cached <file> فایل را از Git بردارید، بی آنکه از دیسک پاک شود.",
                    en: ".gitignore ignores only new files. Run git rm --cached <file> to remove the file from Git without deleting it from the disk.",
                },
            },
            {
                question: {
                    fa: "! در آغاز یک خط چیست؟",
                    en: "What does ! at the start of a line do?",
                },
                answer: {
                    fa: "الگو را از نادیده‌گرفتن بیرون می‌آورد. برای نمونه !.env.example فایل نمونه را در مخزن نگه می‌دارد.",
                    en: "It takes the pattern out of the ignored files. For example, !.env.example keeps the example file in the repository.",
                },
            },
        ],
    },
    example: "*.pem",
};

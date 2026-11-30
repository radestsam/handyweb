import type { ToolDefinition } from "@handyweb/core";

export const commitMessageGeneratorMeta: ToolDefinition = {
    id: "commit-message-generator",
    slug: "commit-message-generator",
    aliases: ["conventional-commit-generator", "git-commit-message", "commit-message-builder"],
    category: "developer",
    alsoIn: [],
    related: [],
    tags: ["git", "commit", "conventional-commits"],
    title: { fa: "ساخت پیام کامیت Git", en: "Git Commit Message Generator" },
    seoTitle: {
        fa: "ساخت پیام کامیت Git با Conventional Commits",
        en: "Git Commit Message Generator: Conventional",
    },
    description: {
        fa: "نوع تغییر، دامنه و خلاصه را وارد کنید و یک پیام کامیت استاندارد Conventional Commits همراه با فرمان git commit آماده بگیرید. طول خطوط هم بررسی می‌شود.",
        en: "Pick the change type, scope, and summary, and get a clean Conventional Commits message plus the ready git commit command. Line lengths are checked too.",
    },
    keywords: {
        fa: ["پیام کامیت", "نوشتن کامیت گیت", "conventional commits فارسی"],
        en: [
            "commit message generator",
            "conventional commits",
            "git commit message",
            "semantic commit message",
            "how to write a commit message",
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
    outputKinds: ["text"],
    limitations: {
        fa: "ابزار تنها آنچه را می‌نویسید قالب‌بندی می‌کند و تغییرهای کد شما را نمی‌خواند. فرمان git برای پوسته‌های POSIX (bash و zsh) است.",
        en: "The tool only formats what you type; it does not read your code changes. The git command is for POSIX shells (bash and zsh).",
    },
    guide: {
        steps: [
            {
                fa: "نوع و دامنه تغییر را برگزینید.",
                en: "Choose the type and the scope of the change.",
            },
            {
                fa: "خلاصه و در صورت نیاز شرح را بنویسید.",
                en: "Type the subject, and a body if necessary.",
            },
            { fa: "پیام یا فرمان git را کپی کنید.", en: "Copy the message or the git command." },
        ],
        faq: [
            {
                question: { fa: "! پس از نوع چیست؟", en: "What does ! after the type mean?" },
                answer: {
                    fa: "یعنی تغییر ناسازگار است. ابزارهای نسخه‌گذاری مانند semantic-release برای آن نسخه اصلی تازه می‌سازند.",
                    en: "It marks a breaking change. Release tools such as semantic-release make a new major version for it.",
                },
            },
        ],
    },
    example: "add login with a one-time code",
};

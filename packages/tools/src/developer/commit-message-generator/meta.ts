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
        en: "Git Commit Message Generator (Conventional)",
    },
    description: {
        fa: "نوع، دامنه، خلاصه و شرح تغییر را بنویسید و یک پیام کامیت Conventional Commits با بررسی طول و فرمان git commit بگیرید.",
        en: "Fill in the type, scope, subject, and body of a change, and get a Conventional Commits message with length checks and the git commit command.",
    },
    keywords: {
        fa: ["پیام کامیت", "conventional commits", "کامیت گیت"],
        en: [
            "commit message generator",
            "conventional commits",
            "git commit message",
            "semantic commit",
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

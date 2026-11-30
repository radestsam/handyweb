import type { ToolDefinition } from "@handyweb/core";

export const changelogGeneratorMeta: ToolDefinition = {
    id: "changelog-generator",
    slug: "changelog-generator",
    aliases: ["changelog-maker", "release-notes-generator", "keep-a-changelog"],
    category: "developer",
    alsoIn: [],
    related: ["markdown-editor"],
    tags: ["changelog", "git", "release", "conventional-commits"],
    title: { fa: "ساخت تغییرنامه (Changelog)", en: "Changelog Generator" },
    seoTitle: {
        fa: "ساخت تغییرنامه (Changelog) از پیام‌های کامیت",
        en: "Changelog Generator from Git Commit Messages",
    },
    description: {
        fa: "خروجی git log را بچسبانید و یک بخش CHANGELOG.md به شیوه Keep a Changelog یا Conventional Changelog بگیرید که بر پایه نوع کامیت گروه‌بندی شده است.",
        en: "Paste the output of git log and get a CHANGELOG.md section in the Keep a Changelog or Conventional Changelog style, grouped by commit type.",
    },
    keywords: {
        fa: ["تغییرنامه", "changelog", "یادداشت انتشار"],
        en: [
            "changelog generator",
            "release notes generator",
            "keep a changelog",
            "conventional changelog",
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
    limits: { maxInputBytes: 2_000_000 },
    limitations: {
        fa: "گروه‌بندی بر پایه پیشوند Conventional Commits است (feat، fix …). کامیت بی‌پیشوند در «Changed» می‌آید. ابزار مخزن شما را نمی‌خواند.",
        en: "Groups come from the Conventional Commits prefix (feat, fix …). A commit without a prefix goes under “Changed”. The tool does not read your repository.",
    },
    guide: {
        steps: [
            {
                fa: "خروجی git log --oneline را بچسبانید.",
                en: "Paste the output of git log --oneline.",
            },
            {
                fa: "نسخه، تاریخ و شیوه را برگزینید.",
                en: "Choose the version, the date, and the style.",
            },
            {
                fa: "بخش تازه را در CHANGELOG.md کپی کنید.",
                en: "Copy the new section into CHANGELOG.md.",
            },
        ],
        faq: [
            {
                question: {
                    fa: "تغییر ناسازگار چگونه نشان داده می‌شود؟",
                    en: "How are breaking changes shown?",
                },
                answer: {
                    fa: "کامیتی که ! پس از نوع یا BREAKING CHANGE دارد، با برچسب BREAKING در گروه خود می‌آید.",
                    en: "A commit with ! after the type, or with BREAKING CHANGE, gets a BREAKING label in its group.",
                },
            },
        ],
    },
    example: "a1b2c3d feat: add search\ne4f5a6b fix: keep the session after a reload",
};

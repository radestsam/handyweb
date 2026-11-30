import type { ToolDefinition } from "@handyweb/core";

export const globTesterMeta: ToolDefinition = {
    id: "glob-tester",
    slug: "glob-tester",
    aliases: ["glob-pattern-tester", "glob-matcher", "wildcard-tester"],
    category: "developer",
    alsoIn: [],
    related: ["regex-tester"],
    tags: ["glob", "wildcard", "pattern", "path"],
    title: { fa: "آزمون الگوی glob", en: "Glob Tester" },
    seoTitle: {
        fa: "آزمون الگوی glob روی مسیر فایل‌ها",
        en: "Glob Tester: Test Glob Patterns Online",
    },
    description: {
        fa: "الگوهای glob مثل src/**/*.ts و !*.test.ts را روی فهرست مسیرها امتحان کنید و ببینید کدام فایل انتخاب می‌شود و کدام الگو تصمیم گرفته است.",
        en: "Try glob patterns like src/**/*.ts and !*.test.ts on a list of paths, and see which files match and which pattern decided.",
    },
    keywords: {
        fa: ["تست glob", "الگوی glob", "wildcard فایل", "تست الگوی gitignore"],
        en: [
            "glob tester",
            "glob pattern tester",
            "test glob pattern online",
            "minimatch tester",
            "wildcard path matcher",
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
    outputKinds: ["structured"],
    limits: { maxInputBytes: 2_000_000 },
    limitations: {
        fa: "قاعده‌های رایج glob پیاده شده‌اند. ابزارها در جزئیات فرق دارند: برای نمونه .gitignore الگوی بی‌/ را در هر ژرفا می‌گیرد، ولی این ابزار نه.",
        en: "The common glob rules are used. Tools differ in details: for example, .gitignore matches a pattern without / at any depth, but this tool does not.",
    },
    guide: {
        steps: [
            { fa: "الگوها را بنویسید.", en: "Type the patterns." },
            { fa: "مسیرها را بچسبانید.", en: "Paste the paths." },
            {
                fa: "برابرها و الگوی تعیین‌کننده هر مسیر را بخوانید.",
                en: "Read the matches and the deciding pattern of each path.",
            },
        ],
        faq: [
            {
                question: { fa: "* با ** چه فرقی دارد؟", en: "How is * different from **?" },
                answer: {
                    fa: "* درون یک پوشه می‌ماند و از / نمی‌گذرد. ** به‌تنهایی در یک بخش مسیر، هر شمار پوشه (حتی صفر) را می‌گیرد.",
                    en: "* stays in one folder and does not cross /. ** as a whole path segment matches any number of folders, even zero.",
                },
            },
        ],
    },
    example: "src/index.ts\nsrc/index.test.ts\nREADME.md",
};

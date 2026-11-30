import type { ToolDefinition } from "@handyweb/core";

export const dockerfileGeneratorMeta: ToolDefinition = {
    id: "dockerfile-generator",
    slug: "dockerfile-generator",
    aliases: ["dockerfile-maker", "docker-file-generator", "dockerignore-generator"],
    category: "developer",
    alsoIn: [],
    related: [],
    tags: ["docker", "dockerfile", "container", "devops"],
    title: { fa: "ساخت Dockerfile", en: "Dockerfile Generator" },
    seoTitle: {
        fa: "ساخت Dockerfile برای Node، Python و Go",
        en: "Dockerfile Generator for Node, Python, and Go",
    },
    description: {
        fa: "یک Dockerfile چندمرحله‌ای و امن با کاربر غیر root، به‌همراه .dockerignore برای Node.js، Python، Go یا سایت استاتیک بسازید.",
        en: "Create a secure multi-stage Dockerfile with a non-root user, plus a .dockerignore, for Node.js, Python, Go, or a static site.",
    },
    keywords: {
        fa: [
            "ساخت dockerfile",
            "داکر فایل",
            "dockerfile نود",
            "dockerfile پایتون",
            "dockerfile گو",
        ],
        en: [
            "dockerfile generator",
            "dockerfile for node",
            "dockerfile for python",
            "golang dockerfile",
            "dockerignore",
        ],
    },
    presets: [
        {
            id: "python",
            title: { fa: "ساخت Dockerfile پایتون", en: "Python Dockerfile Generator" },
            keywords: { fa: ["dockerfile پایتون"], en: ["python dockerfile"] },
            options: { stack: "python" },
        },
        {
            id: "go",
            title: { fa: "ساخت Dockerfile برای Go", en: "Go Dockerfile Generator" },
            keywords: { fa: ["dockerfile گو"], en: ["golang dockerfile"] },
            options: { stack: "go" },
        },
    ],
    execution: "main-thread",
    privacy: "local",
    networkUse: "none",
    maturity: "stable",
    status: "published",
    featured: false,
    inputKinds: ["structured"],
    outputKinds: ["text", "file"],
    limitations: {
        fa: "الگوها برای پروژه‌های رایج‌اند: Node با npm، Python با requirements.txt، Go با go.mod، و سایت ایستا با npm. ابزار پروژه شما را نمی‌خواند و تصویر نمی‌سازد.",
        en: "The templates fit common projects: Node with npm, Python with requirements.txt, Go with go.mod, and a static site built with npm. The tool does not read your project or build an image.",
    },
    guide: {
        steps: [
            { fa: "نوع پروژه را برگزینید.", en: "Choose the stack." },
            {
                fa: "نسخه، درگاه و فرمان‌ها را بنویسید.",
                en: "Type the version, the port, and the commands.",
            },
            {
                fa: "Dockerfile و .dockerignore را کپی یا دانلود کنید.",
                en: "Copy or download the Dockerfile and the .dockerignore.",
            },
        ],
        faq: [
            {
                question: { fa: "چرا CMD به شکل آرایه است؟", en: "Why is CMD an array?" },
                answer: {
                    fa: "شکل exec برنامه را مستقیم، بی‌پوسته، اجرا می‌کند. پس سیگنال توقف (SIGTERM) به برنامه می‌رسد و کانتینر درست بسته می‌شود.",
                    en: "The exec form runs the program directly, without a shell. So the stop signal (SIGTERM) reaches the program, and the container stops cleanly.",
                },
            },
        ],
    },
    example: "node dist/server.js",
};

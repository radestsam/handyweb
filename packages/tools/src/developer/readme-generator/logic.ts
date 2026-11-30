/*
 * Builds a README.md from fields that the user fills in. Empty fields leave
 * their section out. Headings can be in English or Persian.
 */

export type HeadingLanguage = "en" | "fa";

export interface ReadmeSpec {
    name: string;
    tagline: string;
    description: string;
    /** One feature on each line. */
    features: string;
    install: string;
    usage: string;
    /** The language of the usage code block, for example bash or js. */
    usageLanguage: string;
    contributing: boolean;
    license: string;
    author: string;
    headings: HeadingLanguage;
}

const HEADINGS: Record<HeadingLanguage, Record<string, string>> = {
    en: {
        features: "Features",
        install: "Installation",
        usage: "Usage",
        contributing: "Contributing",
        contributingText:
            "Contributions are welcome. Open an issue to talk about a change, or send a pull request.",
        license: "License",
        licenseText: "This project is under the {license} license. See [LICENSE](LICENSE).",
        author: "Author",
    },
    fa: {
        features: "ویژگی‌ها",
        install: "نصب",
        usage: "کاربرد",
        contributing: "مشارکت",
        contributingText:
            "از مشارکت شما استقبال می‌شود. برای گفت‌وگو درباره یک تغییر issue باز کنید، یا pull request بفرستید.",
        license: "مجوز",
        licenseText: "این پروژه زیر مجوز {license} است. [LICENSE](LICENSE) را ببینید.",
        author: "سازنده",
    },
};

function fence(code: string, language: string): string {
    // A fence longer than any run of backticks in the code keeps the block whole.
    const longest = Math.max(2, ...[...code.matchAll(/`+/g)].map((match) => match[0].length));
    const marks = "`".repeat(longest + 1);
    return `${marks}${language.trim()}\n${code.trim()}\n${marks}`;
}

export function buildReadme(spec: ReadmeSpec): string {
    const h = HEADINGS[spec.headings];
    const parts: string[] = [`# ${spec.name.trim() || "Project"}`];
    if (spec.tagline.trim()) parts.push(`> ${spec.tagline.trim()}`);
    if (spec.description.trim()) parts.push(spec.description.trim());
    const features = spec.features
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*[-*]\s*/, "").trim())
        .filter(Boolean);
    if (features.length)
        parts.push(`## ${h["features"]}\n\n${features.map((line) => `- ${line}`).join("\n")}`);
    if (spec.install.trim()) parts.push(`## ${h["install"]}\n\n${fence(spec.install, "bash")}`);
    if (spec.usage.trim())
        parts.push(`## ${h["usage"]}\n\n${fence(spec.usage, spec.usageLanguage)}`);
    if (spec.contributing) parts.push(`## ${h["contributing"]}\n\n${h["contributingText"]}`);
    if (spec.license.trim()) {
        parts.push(
            `## ${h["license"]}\n\n${(h["licenseText"] as string).replace("{license}", spec.license.trim())}`,
        );
    }
    if (spec.author.trim()) parts.push(`## ${h["author"]}\n\n${spec.author.trim()}`);
    return `${parts.join("\n\n")}\n`;
}

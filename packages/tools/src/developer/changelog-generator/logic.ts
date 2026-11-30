/*
 * Turns commit subjects (for example the output of git log --oneline) into a
 * changelog section. Conventional Commits types decide the group. The style
 * is Keep a Changelog 1.1, or the Conventional Changelog headings.
 */

export type Style = "keep-a-changelog" | "conventional";

export interface ChangelogSpec {
    log: string;
    version: string;
    /** YYYY-MM-DD. */
    date: string;
    style: Style;
    /** Also list chore, ci, test, docs, style, and build commits. */
    all: boolean;
}

export interface Commit {
    hash: string;
    type: string;
    scope: string;
    breaking: boolean;
    subject: string;
}

const HEADER = /^(\w+)(?:\(([^)]*)\))?(!)?:\s*(.+)$/;
const HASH = /^([0-9a-f]{7,40})\s+/i;

/** Reads one subject per line. A leading hash, "* ", and "- " are removed. */
export function parseLog(log: string): Commit[] {
    return log
        .split(/\r?\n/)
        .map((line) => line.trim().replace(/^[*-]\s+/, ""))
        .filter(Boolean)
        .map((line) => {
            const hashMatch = HASH.exec(line);
            const hash = hashMatch ? (hashMatch[1] as string).slice(0, 7) : "";
            const rest = hashMatch ? line.slice(hashMatch[0].length) : line;
            const header = HEADER.exec(rest);
            if (!header) return { hash, type: "other", scope: "", breaking: false, subject: rest };
            return {
                hash,
                type: (header[1] as string).toLowerCase(),
                scope: header[2] ?? "",
                breaking: header[3] === "!" || /BREAKING[ -]CHANGE/.test(rest),
                subject: header[4] as string,
            };
        });
}

const KEEP: Record<string, string> = {
    feat: "Added",
    fix: "Fixed",
    perf: "Changed",
    refactor: "Changed",
    revert: "Removed",
    security: "Security",
    deprecate: "Deprecated",
    other: "Changed",
    docs: "Documentation",
    chore: "Maintenance",
    ci: "Maintenance",
    build: "Maintenance",
    test: "Maintenance",
    style: "Maintenance",
};

const KEEP_ORDER = [
    "Added",
    "Changed",
    "Deprecated",
    "Removed",
    "Fixed",
    "Security",
    "Documentation",
    "Maintenance",
];

const CONVENTIONAL: Record<string, string> = {
    feat: "Features",
    fix: "Bug Fixes",
    perf: "Performance Improvements",
    refactor: "Code Refactoring",
    revert: "Reverts",
    other: "Other Changes",
    docs: "Documentation",
    chore: "Miscellaneous Chores",
    ci: "Continuous Integration",
    build: "Build System",
    test: "Tests",
    style: "Styles",
};

const CONVENTIONAL_ORDER = Object.values(CONVENTIONAL);
const MINOR_TYPES = new Set(["docs", "chore", "ci", "build", "test", "style"]);

function line(commit: Commit): string {
    const scope = commit.scope ? `**${commit.scope}:** ` : "";
    const hash = commit.hash ? ` (${commit.hash})` : "";
    return `- ${commit.breaking ? "**BREAKING:** " : ""}${scope}${commit.subject}${hash}`;
}

export function buildChangelog(spec: ChangelogSpec): string {
    const commits = parseLog(spec.log).filter(
        (commit) => spec.all || !MINOR_TYPES.has(commit.type) || commit.breaking,
    );
    const names = spec.style === "keep-a-changelog" ? KEEP : CONVENTIONAL;
    const order = spec.style === "keep-a-changelog" ? KEEP_ORDER : CONVENTIONAL_ORDER;
    const groups = new Map<string, Commit[]>();
    for (const commit of commits) {
        const group = names[commit.type] ?? (names["other"] as string);
        groups.set(group, [...(groups.get(group) ?? []), commit]);
    }
    const version = spec.version.trim() || "Unreleased";
    const title = spec.style === "keep-a-changelog" ? `## [${version}]` : `## ${version}`;
    const parts = [`${title}${spec.date.trim() ? ` - ${spec.date.trim()}` : ""}`];
    for (const name of order) {
        const list = groups.get(name);
        if (list?.length) parts.push(`### ${name}\n\n${list.map(line).join("\n")}`);
    }
    return `${parts.join("\n\n")}\n`;
}

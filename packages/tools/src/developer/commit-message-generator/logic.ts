/*
 * Builds a commit message in the Conventional Commits 1.0 form from fields
 * that the user fills in, and checks it against common rules: a short
 * subject without a period, and a body wrapped at 72 columns.
 */

export const TYPES = [
    "feat",
    "fix",
    "docs",
    "style",
    "refactor",
    "perf",
    "test",
    "build",
    "ci",
    "chore",
    "revert",
] as const;
export type CommitType = (typeof TYPES)[number];

export interface CommitSpec {
    type: CommitType;
    scope: string;
    subject: string;
    body: string;
    breaking: boolean;
    /** The text of the BREAKING CHANGE footer. */
    breakingText: string;
    /** Issue numbers or URLs, for "Closes" footers. */
    closes: string;
    /** Wrap the body at 72 columns. */
    wrap: boolean;
}

export type Warning =
    | "subject-empty"
    | "subject-long"
    | "subject-period"
    | "subject-capital"
    | "scope-space"
    | "body-long-line";

/** Wraps a paragraph at `width` columns. Lines that start with - or * stay list items. */
export function wrapText(text: string, width = 72): string {
    return text
        .replace(/\r\n?/g, "\n")
        .split(/\n{2,}/)
        .map((paragraph) =>
            paragraph
                .split("\n")
                .map((line) => {
                    const list = /^(\s*[-*]\s+)/.exec(line)?.[1] ?? "";
                    const words = line.slice(list.length).split(/\s+/).filter(Boolean);
                    const lines: string[] = [];
                    let current = list;
                    for (const word of words) {
                        const candidate = current === list ? list + word : `${current} ${word}`;
                        if ([...candidate].length > width && current !== list) {
                            lines.push(current);
                            // Lines after the first of a list item line up with its text.
                            current = " ".repeat(list.length) + word;
                        } else {
                            current = candidate;
                        }
                    }
                    lines.push(current);
                    return lines.join("\n");
                })
                .join("\n"),
        )
        .join("\n\n");
}

export function buildMessage(spec: CommitSpec): string {
    const scope = spec.scope.trim();
    const header = `${spec.type}${scope ? `(${scope})` : ""}${spec.breaking ? "!" : ""}: ${spec.subject.trim()}`;
    const parts = [header];
    const body = spec.body.trim();
    if (body) parts.push(spec.wrap ? wrapText(body) : body);
    const footers: string[] = [];
    if (spec.breaking && spec.breakingText.trim())
        footers.push(`BREAKING CHANGE: ${spec.breakingText.trim()}`);
    for (const ref of spec.closes.split(/[\s,]+/).filter(Boolean)) {
        footers.push(`Closes ${/^\d+$/.test(ref) ? `#${ref}` : ref}`);
    }
    if (footers.length) parts.push(footers.join("\n"));
    return parts.join("\n\n");
}

export function checkMessage(spec: CommitSpec): Warning[] {
    const warnings: Warning[] = [];
    const subject = spec.subject.trim();
    const header = buildMessage({ ...spec, body: "", closes: "", breakingText: "" });
    if (subject === "") warnings.push("subject-empty");
    if ([...header].length > 72) warnings.push("subject-long");
    if (/[.。]$/.test(subject)) warnings.push("subject-period");
    if (/^[A-Z][a-z]/.test(subject)) warnings.push("subject-capital");
    if (/\s/.test(spec.scope.trim())) warnings.push("scope-space");
    if (!spec.wrap && spec.body.split("\n").some((line) => [...line].length > 72))
        warnings.push("body-long-line");
    return warnings;
}

/** Quotes one word for a POSIX shell. */
function shellQuote(value: string): string {
    return `'${value.replace(/'/g, `'\\''`)}'`;
}

/** A git commit command with one -m for each paragraph. */
export function gitCommand(message: string): string {
    return [
        "git commit",
        ...message.split("\n\n").map((paragraph) => `-m ${shellQuote(paragraph)}`),
    ].join(" ");
}

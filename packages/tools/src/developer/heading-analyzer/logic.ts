/*
 * Reads the h1 to h6 headings of pasted HTML and checks the outline: one h1,
 * no skipped levels, no empty or repeated headings. The HTML is parsed into an
 * inert document. Scripts do not run and nothing loads. Only the markup of
 * the pasted text is read, so a heading that a script adds later is not seen.
 */

export interface Heading {
    level: number;
    text: string;
}

export type IssueCode =
    | "no-headings"
    | "no-h1"
    | "multiple-h1"
    | "first-not-h1"
    | "skipped-level"
    | "empty"
    | "duplicate"
    | "long";

export interface Issue {
    code: IssueCode;
    /** The 1-based position of the heading in the outline, or 0 for the whole page. */
    position: number;
}

export interface Analysis {
    headings: Heading[];
    issues: Issue[];
    /** The number of headings on each level, from h1 to h6. */
    counts: number[];
    outline: string;
}

export const LONG_HEADING = 70;

export function extractHeadings(html: string): Heading[] {
    // The server renders the page with an empty input, and it has no DOMParser.
    if (html.trim() === "") return [];
    const doc = new DOMParser().parseFromString(html, "text/html");
    return Array.from(doc.querySelectorAll("h1, h2, h3, h4, h5, h6")).map((element) => ({
        level: Number(element.tagName.slice(1)),
        text: (element.textContent ?? "").replace(/\s+/g, " ").trim(),
    }));
}

export function analyze(html: string): Analysis {
    const headings = extractHeadings(html);
    const issues: Issue[] = [];
    const counts = [0, 0, 0, 0, 0, 0];
    const seen = new Map<string, number>();
    let previous = 0;
    headings.forEach((heading, index) => {
        const position = index + 1;
        counts[heading.level - 1] = (counts[heading.level - 1] ?? 0) + 1;
        if (index === 0 && heading.level !== 1) issues.push({ code: "first-not-h1", position });
        // A level may go up or stay. It may go down by one step only.
        else if (previous > 0 && heading.level > previous + 1)
            issues.push({ code: "skipped-level", position });
        if (heading.text === "") issues.push({ code: "empty", position });
        else {
            const key = `${heading.level}:${heading.text.toLowerCase()}`;
            if (seen.has(key)) issues.push({ code: "duplicate", position });
            else seen.set(key, position);
            if (Array.from(heading.text).length > LONG_HEADING)
                issues.push({ code: "long", position });
        }
        previous = heading.level;
    });
    if (headings.length === 0) issues.push({ code: "no-headings", position: 0 });
    else if ((counts[0] ?? 0) === 0) issues.push({ code: "no-h1", position: 0 });
    else if ((counts[0] ?? 0) > 1) issues.push({ code: "multiple-h1", position: 0 });
    const outline = headings
        .map((heading) =>
            `${"  ".repeat(heading.level - 1)}H${heading.level} ${heading.text}`.trimEnd(),
        )
        .join("\n");
    return { headings, issues, counts, outline };
}

import { TEMPLATES, type Template } from "./templates";

/*
 * Joins the chosen templates and the user's own lines into one .gitignore.
 * Each template gets a heading comment. A pattern that an earlier section
 * already has is left out, so the file holds each pattern once.
 */

export function findTemplates(
    query: string,
    templates: readonly Template[] = TEMPLATES,
): Template[] {
    const q = query.trim().toLowerCase();
    if (q === "") return [...templates];
    return templates.filter(
        (template) => template.name.toLowerCase().includes(q) || template.id.includes(q),
    );
}

export function buildGitignore(ids: readonly string[], custom: string): string {
    const seen = new Set<string>();
    const sections: string[] = [];
    const take = (heading: string, patterns: readonly string[]) => {
        const lines = patterns
            .map((line) => line.trimEnd())
            .filter((line) => {
                if (line === "" || line.startsWith("#")) return true;
                if (seen.has(line)) return false;
                seen.add(line);
                return true;
            });
        while (lines.length && lines[lines.length - 1] === "") lines.pop();
        if (lines.some((line) => line !== "" && !line.startsWith("#"))) {
            sections.push([`# ${heading}`, ...lines].join("\n"));
        }
    };
    for (const id of ids) {
        const template = TEMPLATES.find((item) => item.id === id);
        if (template) take(template.name, template.patterns);
    }
    const own = custom.replace(/\r\n?/g, "\n").split("\n");
    if (own.some((line) => line.trim() !== "")) take("Custom", own);
    return sections.length ? `${sections.join("\n\n")}\n` : "";
}

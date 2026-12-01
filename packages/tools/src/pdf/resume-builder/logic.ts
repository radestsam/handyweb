import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { PAGE, toPersianDigits, wrap, type Measure, type Op } from "../shared/canvas-pages";

export const MAX_ENTRIES = 20;
export const MAX_FIELD = 200;
export const MAX_SUMMARY = 1000;
export const MAX_DESCRIPTION = 1500;
export const MAX_SKILLS = 600;

/** The language of the labels and the direction of the page. */
export type Template = "fa" | "en";
export type Accent = "gray" | "blue" | "green";

export interface Experience {
    role: string;
    company: string;
    start: string;
    end: string;
    /** One achievement on each line. Each line becomes a bullet. */
    description: string;
}

export interface Education {
    degree: string;
    school: string;
    start: string;
    end: string;
    note: string;
}

export interface Resume {
    template: Template;
    accent: Accent;
    name: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    website: string;
    summary: string;
    experience: Experience[];
    education: Education[];
    /** Skills, separated by commas, Persian commas, or new lines. */
    skills: string;
}

export const emptyExperience = (): Experience => ({
    role: "",
    company: "",
    start: "",
    end: "",
    description: "",
});
export const emptyEducation = (): Education => ({
    degree: "",
    school: "",
    start: "",
    end: "",
    note: "",
});

export function newResume(template: Template): Resume {
    return {
        template,
        accent: "blue",
        name: "",
        title: "",
        email: "",
        phone: "",
        location: "",
        website: "",
        summary: "",
        experience: [emptyExperience()],
        education: [emptyEducation()],
        skills: "",
    };
}

export const ACCENTS: Record<Accent, string> = {
    gray: "#1f2937",
    blue: "#1d4ed8",
    green: "#047857",
};

export const LABELS = {
    fa: {
        summary: "خلاصه",
        experience: "سوابق کاری",
        education: "تحصیلات",
        skills: "مهارت‌ها",
        present: "تاکنون",
        resume: "رزومه",
    },
    en: {
        summary: "Summary",
        experience: "Experience",
        education: "Education",
        skills: "Skills",
        present: "Present",
        resume: "Resume",
    },
} as const;

/** The skills as a list, split on commas, Persian commas, semicolons, and new lines. */
export function parseSkills(text: string): string[] {
    return text
        .split(/[,،;؛\n]/)
        .map((skill) => skill.trim())
        .filter((skill) => skill !== "");
}

/** A date range such as "2020 – 2023". An empty end with a start means the job goes on. */
export function dateRange(start: string, end: string, template: Template): string {
    const from = start.trim();
    const to = end.trim();
    const text =
        from && to ? `${from} – ${to}` : from ? `${from} – ${LABELS[template].present}` : to;
    return template === "fa" ? toPersianDigits(text) : text;
}

/** The lines of a description, without empty lines and without a bullet mark the user typed. */
export function bulletLines(text: string): string[] {
    return text
        .split(/\r?\n/)
        .map((line) => line.replace(/^\s*(?:[-*•–]\s+)/, "").trim())
        .filter((line) => line !== "");
}

const clean = (value: string) => value.trim();
const digits = (value: string, template: Template) =>
    template === "fa" ? toPersianDigits(clean(value)) : clean(value);

/** The contact items in order, with the digits of the template. */
export function contactItems(resume: Resume): string[] {
    return [
        clean(resume.email),
        digits(resume.phone, resume.template),
        clean(resume.location),
        clean(resume.website),
    ].filter((item) => item !== "");
}

const hasExperience = (entry: Experience) =>
    entry.role.trim() !== "" || entry.company.trim() !== "";
const hasEducation = (entry: Education) => entry.degree.trim() !== "" || entry.school.trim() !== "";

/** The entries that have content, and a check that the resume has a name. */
export function validate(resume: Resume): { experience: Experience[]; education: Education[] } {
    if (resume.name.trim() === "")
        throw new ToolFailure(
            "invalid-input",
            { fa: "نام را بنویسید.", en: "Write your name." },
            "name",
        );
    return {
        experience: resume.experience.filter(hasExperience),
        education: resume.education.filter(hasEducation),
    };
}

const COLORS = { text: "#111827", muted: "#6b7280", line: "#d1d5db" };

/**
 * Lays the resume out on A4 pages in one column, which is the easiest layout
 * for a person and for a hiring system to read. An entry is kept on one page
 * when it fits.
 */
export function layoutResume(resume: Resume, measure: Measure): Op[][] {
    const { experience, education } = validate(resume);
    const labels = LABELS[resume.template];
    const accent = ACCENTS[resume.accent];
    const { width, height, margin } = { ...PAGE, margin: 44 };
    const inner = width - 2 * margin;
    const bottom = height - margin;
    const pages: Op[][] = [[]];
    let ops = pages[0] as Op[];
    let y = margin;

    const text = (
        x: number,
        baseline: number,
        value: string,
        size: number,
        options: { align?: "start" | "end"; bold?: boolean; color?: string } = {},
    ) =>
        ops.push({
            kind: "text",
            x,
            y: baseline,
            text: value,
            size,
            bold: options.bold ?? false,
            align: options.align ?? "start",
            color: options.color ?? COLORS.text,
        });
    const newPage = () => {
        ops = [];
        pages.push(ops);
        y = margin;
    };
    const room = (height: number) => {
        // An entry taller than a page cannot be kept together, so it starts where it is.
        if (y + height > bottom && height <= bottom - margin) newPage();
    };

    // The name, the title, and the contact line.
    for (const line of wrap(clean(resume.name), inner, 26, true, measure)) {
        text(margin, y + 22, line, 26, { bold: true, color: accent });
        y += 30;
    }
    if (resume.title.trim() !== "") {
        for (const line of wrap(clean(resume.title), inner, 13, false, measure)) {
            text(margin, y + 12, line, 13, { color: COLORS.muted });
            y += 18;
        }
    }
    const contact = contactItems(resume);
    if (contact.length > 0) {
        y += 4;
        for (const line of wrap(contact.join("   |   "), inner, 10, false, measure)) {
            text(margin, y + 10, line, 10, { color: COLORS.muted });
            y += 14;
        }
    }
    y += 8;

    const heading = (label: string) => {
        room(40);
        y += 8;
        text(margin, y + 11, label, 11, { bold: true, color: accent });
        y += 16;
        ops.push({
            kind: "line",
            x1: margin,
            y1: y,
            x2: width - margin,
            y2: y,
            color: accent,
            width: 0.8,
        });
        y += 8;
    };

    const bullets = (lines: string[]) => {
        const indent = 12;
        for (const line of lines)
            for (const [i, part] of wrap(line, inner - indent, 10, false, measure).entries()) {
                if (y + 14 > bottom) newPage();
                if (i === 0) text(margin + 2, y + 10, "•", 10, { color: COLORS.muted });
                text(margin + indent, y + 10, part, 10);
                y += 14;
            }
    };

    // The height of lines of text, for the keep-together check.
    const block = (lines: number) => lines * 14;

    if (resume.summary.trim() !== "") {
        heading(labels.summary);
        for (const line of wrap(clean(resume.summary), inner, 10, false, measure)) {
            if (y + 14 > bottom) newPage();
            text(margin, y + 10, line, 10);
            y += 14;
        }
    }

    if (experience.length > 0) {
        heading(labels.experience);
        for (const entry of experience) {
            const lines = bulletLines(entry.description).flatMap((line) =>
                wrap(line, inner - 12, 10, false, measure),
            );
            room(18 + (entry.company.trim() ? 14 : 0) + block(Math.min(lines.length, 2)));
            const range = dateRange(entry.start, entry.end, resume.template);
            text(margin, y + 11, clean(entry.role), 11, { bold: true });
            if (range !== "")
                text(width - margin, y + 11, range, 10, { align: "end", color: COLORS.muted });
            y += 16;
            if (entry.company.trim() !== "") {
                text(margin, y + 10, clean(entry.company), 10.5, { color: COLORS.muted });
                y += 14;
            }
            bullets(bulletLines(entry.description));
            y += 8;
        }
    }

    if (education.length > 0) {
        heading(labels.education);
        for (const entry of education) {
            room(30);
            const range = dateRange(entry.start, entry.end, resume.template);
            text(margin, y + 11, clean(entry.degree), 11, { bold: true });
            if (range !== "")
                text(width - margin, y + 11, range, 10, { align: "end", color: COLORS.muted });
            y += 16;
            if (entry.school.trim() !== "") {
                text(margin, y + 10, clean(entry.school), 10.5, { color: COLORS.muted });
                y += 14;
            }
            for (const line of entry.note.trim() === ""
                ? []
                : wrap(clean(entry.note), inner, 10, false, measure)) {
                if (y + 14 > bottom) newPage();
                text(margin, y + 10, line, 10);
                y += 14;
            }
            y += 8;
        }
    }

    const skills = parseSkills(resume.skills);
    if (skills.length > 0) {
        heading(labels.skills);
        for (const line of wrap(skills.join(" · "), inner, 10, false, measure)) {
            if (y + 14 > bottom) newPage();
            text(margin, y + 10, line, 10);
            y += 14;
        }
    }
    return pages;
}

const escapeHtml = (value: string) =>
    value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

/**
 * The resume as one HTML file with its own style. It has no script, no
 * remote font, and no link to another site. The text can be selected and
 * edited, and the page prints well. Every value is escaped.
 */
export function resumeToHtml(resume: Resume): string {
    const { experience, education } = validate(resume);
    const labels = LABELS[resume.template];
    const accent = ACCENTS[resume.accent];
    const rtl = resume.template === "fa";
    const e = escapeHtml;
    const section = (title: string, body: string) =>
        body === "" ? "" : `<section><h2>${e(title)}</h2>${body}</section>`;
    const entry = (heading: string, sub: string, range: string, body: string) =>
        `<article><div class="row"><h3>${e(heading)}</h3>${range ? `<span class="muted">${e(range)}</span>` : ""}</div>${sub ? `<p class="muted">${e(sub)}</p>` : ""}${body}</article>`;
    const bullets = (lines: string[]) =>
        lines.length === 0 ? "" : `<ul>${lines.map((line) => `<li>${e(line)}</li>`).join("")}</ul>`;
    const contact = contactItems(resume);
    const body = [
        `<header><h1>${e(clean(resume.name))}</h1>${resume.title.trim() ? `<p class="title">${e(clean(resume.title))}</p>` : ""}${contact.length > 0 ? `<p class="muted">${contact.map((item) => `<span dir="auto">${e(item)}</span>`).join(" | ")}</p>` : ""}</header>`,
        section(
            labels.summary,
            resume.summary.trim()
                ? `<p>${e(clean(resume.summary)).replace(/\r?\n/g, "<br>")}</p>`
                : "",
        ),
        section(
            labels.experience,
            experience
                .map((item) =>
                    entry(
                        clean(item.role),
                        clean(item.company),
                        dateRange(item.start, item.end, resume.template),
                        bullets(bulletLines(item.description)),
                    ),
                )
                .join(""),
        ),
        section(
            labels.education,
            education
                .map((item) =>
                    entry(
                        clean(item.degree),
                        clean(item.school),
                        dateRange(item.start, item.end, resume.template),
                        item.note.trim() ? `<p>${e(clean(item.note))}</p>` : "",
                    ),
                )
                .join(""),
        ),
        section(
            labels.skills,
            (() => {
                const skills = parseSkills(resume.skills);
                return skills.length === 0 ? "" : `<p>${skills.map(e).join(" · ")}</p>`;
            })(),
        ),
    ].join("");
    const style = `body{font-family:Tahoma,"Segoe UI",system-ui,sans-serif;color:#111827;line-height:1.6;margin:0;padding:2rem 1rem;background:#fff}main{max-width:48rem;margin:0 auto}h1{margin:0;font-size:2rem;color:${accent}}h2{margin:1.6rem 0 .6rem;padding-bottom:.25rem;border-bottom:1px solid ${accent};font-size:1rem;color:${accent}}h3{margin:0;font-size:1rem}p{margin:.25rem 0}ul{margin:.25rem 0 .6rem;padding-inline-start:1.25rem}.title{font-size:1.1rem;color:#6b7280}.muted{color:#6b7280}.row{display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap;align-items:baseline}article{margin-top:.75rem}@media print{body{padding:0}}`;
    return `<!doctype html>\n<html lang="${resume.template}" dir="${rtl ? "rtl" : "ltr"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${e(clean(resume.name))} - ${e(labels.resume)}</title><style>${style}</style></head><body><main>${body}</main></body></html>\n`;
}

/** The name of a file, from the name of the person. */
export function resumeName(resume: Resume, extension: "pdf" | "html"): string {
    const base = resume.name
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^\p{L}\p{N}_-]+/gu, "")
        .slice(0, 60);
    return safeFileName(`resume-${base || "cv"}.${extension}`);
}

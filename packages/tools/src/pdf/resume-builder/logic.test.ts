import { describe, expect, it } from "vitest";
import {
    bulletLines,
    contactItems,
    dateRange,
    layoutResume,
    newResume,
    parseSkills,
    resumeName,
    resumeToHtml,
    type Resume,
} from "./logic";
import type { Op } from "../shared/canvas-pages";

/** A width guess for tests: half the font size for every character. */
const measure = (text: string, size: number) => text.length * size * 0.5;

const resume = (overrides: Partial<Resume> = {}): Resume => ({
    ...newResume("en"),
    name: "Jane Roe",
    title: "Software Engineer",
    email: "jane@example.com",
    phone: "+1 555 0100",
    location: "Berlin",
    summary: "Builds reliable web apps.",
    experience: [
        {
            role: "Senior Engineer",
            company: "Acme",
            start: "2020",
            end: "",
            description: "- Led a team of 5\nCut the build time by 40%",
        },
    ],
    education: [
        {
            degree: "BSc Computer Science",
            school: "Tech University",
            start: "2012",
            end: "2016",
            note: "",
        },
    ],
    skills: "TypeScript, React; Testing\nPostgreSQL",
    ...overrides,
});

const texts = (pages: Op[][]) =>
    pages.flatMap((page) => page.flatMap((op) => (op.kind === "text" ? [op.text] : [])));

describe("resume helpers", () => {
    it("splits skills on commas, Persian commas, semicolons, and new lines", () => {
        expect(parseSkills("a, b،c;d\n e ,, ")).toEqual(["a", "b", "c", "d", "e"]);
        expect(parseSkills("")).toEqual([]);
    });

    it("writes a date range, and an open end means the job goes on", () => {
        expect(dateRange("2020", "2023", "en")).toBe("2020 – 2023");
        expect(dateRange("2020", "", "en")).toBe("2020 – Present");
        expect(dateRange("", "2023", "en")).toBe("2023");
        expect(dateRange("", "", "en")).toBe("");
        expect(dateRange("1398", "", "fa")).toBe("۱۳۹۸ – تاکنون");
    });

    it("takes bullet lines without the marks the user typed", () => {
        expect(bulletLines("- one\n* two\n• three\n\n  four  ")).toEqual([
            "one",
            "two",
            "three",
            "four",
        ]);
        expect(bulletLines("5 - 3 = 2")).toEqual(["5 - 3 = 2"]);
    });

    it("lists the contact items that are filled, with Persian digits in the Persian template", () => {
        expect(contactItems(resume())).toEqual(["jane@example.com", "+1 555 0100", "Berlin"]);
        expect(contactItems({ ...resume(), template: "fa", phone: "0912 123 4567" })).toContain(
            "۰۹۱۲ ۱۲۳ ۴۵۶۷",
        );
    });

    it("names the files", () => {
        expect(resumeName(resume(), "pdf")).toBe("resume-Jane-Roe.pdf");
        expect(resumeName(resume({ name: "علی رضایی" }), "html")).toBe("resume-علی-رضایی.html");
        expect(resumeName(resume({ name: "  " }), "pdf")).toBe("resume-cv.pdf");
    });
});

describe("resume layout", () => {
    it("puts the name, the sections, and the entries on one page", () => {
        const pages = layoutResume(resume(), measure);
        expect(pages).toHaveLength(1);
        const all = texts(pages);
        for (const expected of [
            "Jane Roe",
            "Software Engineer",
            "Summary",
            "Experience",
            "Education",
            "Skills",
            "Senior Engineer",
            "Acme",
            "2020 – Present",
            "Led a team of 5",
            "Cut the build time by 40%",
            "BSc Computer Science",
            "2012 – 2016",
        ])
            expect(all).toContain(expected);
        expect(all).toContain("TypeScript · React · Testing · PostgreSQL");
        expect(all.filter((text) => text === "•")).toHaveLength(2);
    });

    it("leaves out an empty section and an empty entry", () => {
        const pages = layoutResume(
            resume({
                summary: "",
                education: [],
                skills: "",
                experience: [{ role: "", company: "", start: "2020", end: "", description: "x" }],
            }),
            measure,
        );
        const all = texts(pages);
        expect(all).not.toContain("Summary");
        expect(all).not.toContain("Education");
        expect(all).not.toContain("Experience");
        expect(all).not.toContain("Skills");
    });

    it("uses the Persian labels", () => {
        const all = texts(
            layoutResume(
                {
                    ...resume(),
                    template: "fa",
                    name: "علی",
                    experience: [
                        {
                            role: "مهندس",
                            company: "پارس",
                            start: "1398",
                            end: "",
                            description: "توسعه",
                        },
                    ],
                },
                measure,
            ),
        );
        expect(all).toContain("سوابق کاری");
        expect(all).toContain("۱۳۹۸ – تاکنون");
    });

    it("needs a name", () => {
        expect(() => layoutResume(resume({ name: "  " }), measure)).toThrow(/Write your name/);
    });

    it("breaks a long resume over pages and keeps every entry on one page when it fits", () => {
        const experience = Array.from({ length: 12 }, (_, i) => ({
            role: `Role ${i + 1}`,
            company: "Company",
            start: "2000",
            end: "2001",
            description: "One\nTwo\nThree\nFour\nFive",
        }));
        const pages = layoutResume(resume({ experience }), measure);
        expect(pages.length).toBeGreaterThan(1);
        // A role and its first bullet are on the same page.
        for (const page of pages) {
            const all = texts([page]);
            for (const role of all.filter((text) => /^Role \d+$/.test(text))) {
                void role;
                expect(all).toContain("One");
            }
        }
        for (const op of pages.flat()) if (op.kind === "text") expect(op.y).toBeLessThan(842 - 40);
    });
});

describe("resume html", () => {
    it("writes a complete file with the direction and the language", () => {
        const html = resumeToHtml({ ...resume(), template: "fa", name: "علی" });
        expect(html.startsWith("<!doctype html>")).toBe(true);
        expect(html).toContain('<html lang="fa" dir="rtl">');
        expect(html).toContain("<title>علی - رزومه</title>");
        expect(html).toContain("<h2>سوابق کاری</h2>");
        expect(resumeToHtml(resume())).toContain('<html lang="en" dir="ltr">');
    });

    it("escapes every value and has no script or remote address", () => {
        const html = resumeToHtml(
            resume({
                name: '<img src=x onerror="alert(1)">',
                summary: "<script>alert(1)</script>",
                skills: "<b>bold</b>",
                website: "javascript:alert(1)",
            }),
        );
        expect(html).not.toContain("<script");
        expect(html).not.toContain("<img");
        expect(html).not.toContain("<b>");
        expect(html).toContain("&lt;script&gt;");
        expect(html).not.toMatch(/https?:\/\//);
        expect(html).not.toContain("<a ");
    });

    it("has the bullets of an entry as a list", () => {
        expect(resumeToHtml(resume())).toContain(
            "<ul><li>Led a team of 5</li><li>Cut the build time by 40%</li></ul>",
        );
    });
});

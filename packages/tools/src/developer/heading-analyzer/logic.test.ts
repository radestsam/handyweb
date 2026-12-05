// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { analyze, extractHeadings } from "./logic";

describe("extractHeadings", () => {
    it("reads headings in order and collapses white space", () => {
        expect(
            extractHeadings("<h1>Title</h1><p>x</p><h2> Two\n  words <em>here</em></h2>"),
        ).toEqual([
            { level: 1, text: "Title" },
            { level: 2, text: "Two words here" },
        ]);
    });

    it("does not run scripts", () => {
        const w = window as unknown as { ran?: boolean };
        extractHeadings(
            '<h1>a</h1><img src=x onerror="window.ran=true"><script>window.ran=true</script>',
        );
        expect(w.ran).toBeUndefined();
    });
});

describe("analyze", () => {
    it("accepts a clean outline", () => {
        const result = analyze("<h1>A</h1><h2>B</h2><h3>C</h3><h2>D</h2>");
        expect(result.issues).toEqual([]);
        expect(result.counts).toEqual([1, 2, 1, 0, 0, 0]);
        expect(result.outline).toBe("H1 A\n  H2 B\n    H3 C\n  H2 D");
    });

    it("reports a missing and a repeated h1", () => {
        expect(analyze("<h2>A</h2>").issues.map((i) => i.code)).toEqual(["first-not-h1", "no-h1"]);
        expect(analyze("<h1>A</h1><h1>B</h1>").issues).toEqual([
            { code: "multiple-h1", position: 0 },
        ]);
    });

    it("reports a skipped level with its position and allows going back up", () => {
        expect(analyze("<h1>A</h1><h3>B</h3>").issues).toEqual([
            { code: "skipped-level", position: 2 },
        ]);
        expect(analyze("<h1>A</h1><h2>B</h2><h3>C</h3><h2>D</h2><h3>E</h3>").issues).toEqual([]);
    });

    it("reports empty, repeated, and long headings", () => {
        const result = analyze(
            `<h1>A</h1><h2></h2><h2>Same</h2><h2>same</h2><h2>${"x".repeat(71)}</h2>`,
        );
        expect(result.issues).toEqual([
            { code: "empty", position: 2 },
            { code: "duplicate", position: 4 },
            { code: "long", position: 5 },
        ]);
    });

    it("reports a page without headings", () => {
        expect(analyze("<p>none</p>").issues).toEqual([{ code: "no-headings", position: 0 }]);
        expect(analyze("").outline).toBe("");
    });

    it("reads Persian headings", () => {
        expect(analyze("<h1>عنوان</h1>").outline).toBe("H1 عنوان");
    });
});

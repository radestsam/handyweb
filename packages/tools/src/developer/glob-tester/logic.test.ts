import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { compileRules, globToRegexSource, testPaths, type GlobOptions } from "./logic";

const options: GlobOptions = { dot: false, caseInsensitive: false };

function matches(glob: string, path: string, overrides: Partial<GlobOptions> = {}): boolean {
    return new RegExp(globToRegexSource(glob, { ...options, ...overrides })).test(path);
}

describe("globToRegexSource", () => {
    it("matches * inside one segment only", () => {
        expect(matches("*.ts", "a.ts")).toBe(true);
        expect(matches("*.ts", "src/a.ts")).toBe(false);
        expect(matches("src/*.ts", "src/a.ts")).toBe(true);
    });

    it("matches ** across segments, also zero of them", () => {
        expect(matches("src/**/*.ts", "src/a.ts")).toBe(true);
        expect(matches("src/**/*.ts", "src/x/y/a.ts")).toBe(true);
        expect(matches("**/test/**", "a/test/b/c.js")).toBe(true);
        expect(matches("src/**", "src/a/b")).toBe(true);
        expect(matches("src/**", "lib/a")).toBe(false);
    });

    it("matches ?, classes, and braces", () => {
        expect(matches("file?.txt", "file1.txt")).toBe(true);
        expect(matches("file?.txt", "file10.txt")).toBe(false);
        expect(matches("[a-c]*.md", "b.md")).toBe(true);
        expect(matches("[!a-c]*.md", "b.md")).toBe(false);
        expect(matches("*.{js,ts}", "a.ts")).toBe(true);
        expect(matches("*.{js,{ts,tsx}}", "a.tsx")).toBe(true);
        expect(matches("*.{js,ts}", "a.css")).toBe(false);
    });

    it("keeps dot files apart unless asked", () => {
        expect(matches("*", ".env")).toBe(false);
        expect(matches("*", ".env", { dot: true })).toBe(true);
        expect(matches("**/*.js", "a/.cache/x.js")).toBe(false);
        expect(matches(".env*", ".env.local")).toBe(true);
    });

    it("escapes regex characters and reads \\ escapes", () => {
        expect(matches("a+b(1).txt", "a+b(1).txt")).toBe(true);
        expect(matches("\\*.txt", "*.txt")).toBe(true);
        expect(matches("\\*.txt", "a.txt")).toBe(false);
        expect(matches("گزارش-*.pdf", "گزارش-۱۴۰۳.pdf")).toBe(true);
    });

    it("rejects an open brace", () => {
        expect(() => globToRegexSource("*.{js", options)).toThrow(ToolFailure);
    });
});

describe("testPaths", () => {
    it("lets later rules win and reports the deciding rule", () => {
        const rules = compileRules("# all sources\nsrc/**/*.ts\n!**/*.test.ts\n", options);
        expect(testPaths("src/a.ts\nsrc/a.test.ts\n./src/b/c.ts\nREADME.md", rules)).toEqual([
            { path: "src/a.ts", matched: true, rule: "src/**/*.ts" },
            { path: "src/a.test.ts", matched: false, rule: "!**/*.test.ts" },
            { path: "./src/b/c.ts", matched: true, rule: "src/**/*.ts" },
            { path: "README.md", matched: false, rule: null },
        ]);
    });

    it("can ignore case and read Windows paths", () => {
        const rules = compileRules("*.JPG", { ...options, caseInsensitive: true });
        expect(testPaths("photo.jpg", rules)[0]?.matched).toBe(true);
        expect(testPaths("a\\b.ts", compileRules("a/*.ts", options))[0]?.matched).toBe(true);
    });
});

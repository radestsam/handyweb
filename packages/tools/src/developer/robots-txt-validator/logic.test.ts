import { describe, expect, it } from "vitest";
import { parseRobots, testPath } from "./logic";

const FILE = `# sample
User-agent: *
Disallow: /admin/
Allow: /admin/public/
Disallow: /*.pdf$

User-agent: Googlebot
User-agent: Bingbot
Disallow: /private
Crawl-delay: 5

Sitemap: https://example.com/sitemap.xml
`;

describe("parseRobots", () => {
    it("builds groups from consecutive User-agent lines", () => {
        const parsed = parseRobots(FILE);
        expect(parsed.groups).toHaveLength(2);
        expect(parsed.groups[1]?.agents).toEqual(["Googlebot", "Bingbot"]);
        expect(parsed.groups[1]?.crawlDelay).toBe("5");
        expect(parsed.sitemaps).toEqual(["https://example.com/sitemap.xml"]);
        expect(parsed.issues).toEqual([]);
    });

    it("reports each problem with its line number", () => {
        const parsed = parseRobots(
            "Disallow: /a\nUser-agent: *\nDisalow: /b\nnonsense\nDisallow: admin\nSitemap: /s.xml\nCrawl-delay: soon\nUser-agent:",
        );
        expect(parsed.issues).toEqual([
            { line: 1, code: "rule-before-agent" },
            { line: 3, code: "unknown-directive" },
            { line: 4, code: "missing-colon" },
            { line: 5, code: "bad-path" },
            { line: 6, code: "sitemap-relative" },
            { line: 7, code: "bad-delay" },
            { line: 8, code: "agent-empty" },
        ]);
    });

    it("flags an empty file and a file over 500 KiB", () => {
        expect(parseRobots("  \n").issues).toEqual([{ line: 0, code: "empty" }]);
        const big = `User-agent: *\n${"#".repeat(512 * 1024)}\nDisallow: /`;
        expect(parseRobots(big).issues).toContainEqual({ line: 0, code: "too-large" });
    });

    it("ignores comments, a byte order mark, and mixed line endings", () => {
        const parsed = parseRobots("﻿User-agent: * # all\r\nDisallow: /x # no\r\n");
        expect(parsed.groups[0]?.rules).toEqual([{ kind: "disallow", pattern: "/x", line: 2 }]);
    });
});

describe("testPath", () => {
    const parsed = parseRobots(FILE);

    it("uses the longest matching pattern", () => {
        expect(testPath(parsed, "Mozilla", "/admin/secret").allowed).toBe(false);
        const result = testPath(parsed, "Mozilla", "/admin/public/page");
        expect(result.allowed).toBe(true);
        expect(result.rule?.pattern).toBe("/admin/public/");
    });

    it("lets Allow win a tie", () => {
        const tie = parseRobots("User-agent: *\nDisallow: /a\nAllow: /a");
        expect(testPath(tie, "x", "/a").allowed).toBe(true);
    });

    it("supports * and $", () => {
        expect(testPath(parsed, "x", "/files/a.pdf").allowed).toBe(false);
        expect(testPath(parsed, "x", "/files/a.pdf?x=1").allowed).toBe(true);
    });

    it("prefers the group that names the crawler", () => {
        const googlebot = testPath(parsed, "Googlebot/2.1", "/admin/x");
        expect(googlebot.group).toBe("googlebot");
        expect(googlebot.allowed).toBe(true);
        expect(testPath(parsed, "Googlebot", "/private/x").allowed).toBe(false);
    });

    it("allows everything when no group applies or the Disallow is empty", () => {
        expect(
            testPath(parseRobots("User-agent: Bingbot\nDisallow: /"), "Googlebot", "/").allowed,
        ).toBe(true);
        expect(testPath(parseRobots("User-agent: *\nDisallow:"), "x", "/a").allowed).toBe(true);
    });

    it("adds a leading slash to a path", () => {
        expect(testPath(parsed, "x", "admin/x").path).toBe("/admin/x");
    });
});

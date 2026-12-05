import { describe, expect, it } from "vitest";
import { buildSitemap, escapeXml } from "./logic";

describe("buildSitemap", () => {
    it("writes one url element for each line", () => {
        const { xml, entries, warnings } = buildSitemap({
            urls: "https://example.com/\nhttps://example.com/a | 2026-12-01\n",
            defaultLastmod: "",
        });
        expect(entries).toEqual([
            { loc: "https://example.com/", lastmod: "" },
            { loc: "https://example.com/a", lastmod: "2026-12-01" },
        ]);
        expect(warnings).toEqual([]);
        expect(xml).toBe(
            `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://example.com/</loc>
  </url>
  <url>
    <loc>https://example.com/a</loc>
    <lastmod>2026-12-01</lastmod>
  </url>
</urlset>
`,
        );
    });

    it("uses the default date for lines without one", () => {
        const { entries } = buildSitemap({
            urls: "https://example.com/a\nhttps://example.com/b | 2026-01-02",
            defaultLastmod: "2026-12-05",
        });
        expect(entries.map((entry) => entry.lastmod)).toEqual(["2026-12-05", "2026-01-02"]);
    });

    it("skips bad URLs and reports their lines", () => {
        const { entries, warnings } = buildSitemap({
            urls: "https://example.com/\n/relative\nftp://example.com/x\nnot a url",
            defaultLastmod: "",
        });
        expect(entries).toHaveLength(1);
        expect(warnings).toEqual([
            { code: "bad-url", line: 2 },
            { code: "bad-url", line: 3 },
            { code: "bad-url", line: 4 },
        ]);
    });

    it("drops duplicates, removes fragments, and flags other hosts", () => {
        const { entries, warnings } = buildSitemap({
            urls: "https://example.com/a\nhttps://example.com/a#top\nhttps://other.test/b",
            defaultLastmod: "",
        });
        expect(entries.map((entry) => entry.loc)).toEqual([
            "https://example.com/a",
            "https://other.test/b",
        ]);
        expect(warnings).toEqual([
            { code: "fragment", line: 2 },
            { code: "duplicate", line: 2 },
            { code: "other-host", line: 3 },
        ]);
    });

    it("flags a bad date on a line and a bad default date", () => {
        const line = buildSitemap({ urls: "https://example.com/ | yesterday", defaultLastmod: "" });
        expect(line.warnings).toEqual([{ code: "bad-date", line: 1 }]);
        expect(line.entries[0]?.lastmod).toBe("");
        const fallback = buildSitemap({
            urls: "https://example.com/",
            defaultLastmod: "2026-13-40",
        });
        expect(fallback.warnings).toEqual([{ code: "bad-date", line: 0 }]);
        expect(fallback.entries[0]?.lastmod).toBe("");
    });

    it("escapes characters that XML reserves", () => {
        const { xml } = buildSitemap({ urls: "https://example.com/?a=1&b=2", defaultLastmod: "" });
        expect(xml).toContain("<loc>https://example.com/?a=1&amp;b=2</loc>");
        expect(escapeXml(`<"'&>`)).toBe("&lt;&quot;&apos;&amp;&gt;");
    });

    it("writes Persian paths percent-encoded", () => {
        const { entries } = buildSitemap({ urls: "https://example.com/ابزار", defaultLastmod: "" });
        expect(entries[0]?.loc).toBe("https://example.com/%D8%A7%D8%A8%D8%B2%D8%A7%D8%B1");
    });

    it("returns an empty file for an empty list and warns above 50,000 URLs", () => {
        expect(buildSitemap({ urls: "", defaultLastmod: "" }).xml).toBe("");
        const many = Array.from({ length: 50_001 }, (_, i) => `https://example.com/${i}`).join(
            "\n",
        );
        expect(buildSitemap({ urls: many, defaultLastmod: "" }).warnings).toContainEqual({
            code: "too-many",
            line: 0,
        });
    });
});

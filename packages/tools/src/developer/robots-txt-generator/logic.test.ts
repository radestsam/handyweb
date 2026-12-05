import { describe, expect, it } from "vitest";
import { buildRobots, checkRobots, emptyGroup, preset, type RobotsSpec } from "./logic";

const spec = (over: Partial<RobotsSpec> = {}): RobotsSpec => ({
    groups: [emptyGroup()],
    sitemaps: "",
    ...over,
});

describe("buildRobots", () => {
    it("writes an empty Disallow for a group without rules", () => {
        expect(buildRobots(spec())).toBe("User-agent: *\nDisallow:\n");
    });

    it("writes allow, disallow, and crawl delay lines", () => {
        const text = buildRobots(
            spec({
                groups: [
                    {
                        agents: "Googlebot, Bingbot",
                        allow: "/public/",
                        disallow: "/admin/\n/tmp/",
                        crawlDelay: "10",
                    },
                ],
            }),
        );
        expect(text).toBe(
            "User-agent: Googlebot\nUser-agent: Bingbot\nAllow: /public/\nDisallow: /admin/\nDisallow: /tmp/\nCrawl-delay: 10\n",
        );
    });

    it("separates groups with a blank line and ends with sitemaps", () => {
        const text = buildRobots({
            groups: [
                { ...emptyGroup(), agents: "BadBot", disallow: "/" },
                { ...emptyGroup(), allow: "/" },
            ],
            sitemaps: "https://example.com/sitemap.xml\nhttps://example.com/b.xml",
        });
        expect(text).toBe(
            "User-agent: BadBot\nDisallow: /\n\nUser-agent: *\nAllow: /\n\nSitemap: https://example.com/sitemap.xml\nSitemap: https://example.com/b.xml\n",
        );
    });

    it("skips a group without a crawler and returns nothing for no groups", () => {
        expect(buildRobots(spec({ groups: [{ ...emptyGroup(), agents: " , " }] }))).toBe("");
    });

    it("builds the presets", () => {
        expect(buildRobots(preset("block-all"))).toBe("User-agent: *\nDisallow: /\n");
        const ai = buildRobots(preset("block-ai"));
        expect(ai).toContain("User-agent: GPTBot\nUser-agent: ClaudeBot");
        expect(ai.endsWith("User-agent: *\nDisallow:\n")).toBe(true);
    });
});

describe("checkRobots", () => {
    it("passes the allow-all preset", () => {
        expect(checkRobots(preset("allow-all"))).toEqual([]);
    });

    it("warns when every crawler is blocked", () => {
        expect(checkRobots(preset("block-all"))).toEqual(["blocks-all"]);
    });

    it("warns about a missing crawler, a bad path, and a bad delay", () => {
        const found = checkRobots(
            spec({ groups: [{ agents: "", allow: "", disallow: "admin", crawlDelay: "x" }] }),
        );
        expect(found).toEqual(expect.arrayContaining(["no-agent", "bad-path", "bad-delay"]));
    });

    it("warns that Google ignores Crawl-delay, and about a relative sitemap", () => {
        const found = checkRobots(
            spec({ groups: [{ ...emptyGroup(), crawlDelay: "5" }], sitemaps: "/sitemap.xml" }),
        );
        expect(found).toEqual(["delay-ignored", "sitemap-relative"]);
    });

    it("accepts wildcard paths", () => {
        expect(
            checkRobots(spec({ groups: [{ ...emptyGroup(), disallow: "*.pdf$\n/a/*" }] })),
        ).toEqual([]);
    });
});

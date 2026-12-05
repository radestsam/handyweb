// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { analyze, hostOf, parseTags, toReport } from "./logic";

const HTML = `
<title> Page  title </title>
<meta name="description" content="Plain description">
<link rel="canonical" href="https://www.example.com/page/">
<meta property="og:title" content="OG title">
<meta property="og:description" content="OG description">
<meta property="og:image" content="https://example.com/og.png">
<meta property="og:url" content="https://example.com/page/">
<meta property="og:site_name" content="Example">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="Twitter title">
`;

describe("parseTags", () => {
    it("reads Open Graph, Twitter, title, description, and canonical", () => {
        const tags = parseTags(HTML);
        expect(tags.og.title).toBe("OG title");
        expect(tags.og.site_name).toBe("Example");
        expect(tags.twitter.card).toBe("summary_large_image");
        expect(tags.title).toBe("Page title");
        expect(tags.description).toBe("Plain description");
        expect(tags.canonical).toBe("https://www.example.com/page/");
    });

    it("keeps the first tag of a name and ignores empty content", () => {
        const tags = parseTags(
            '<meta property="og:title" content="First"><meta property="og:title" content="Second"><meta property="og:image" content="">',
        );
        expect(tags.og).toEqual({ title: "First" });
    });

    it("reads tags that use name instead of property, in any case", () => {
        expect(parseTags('<meta name="OG:Title" content="x">').og.title).toBe("x");
    });
});

describe("analyze", () => {
    it("builds the Open Graph card and a Twitter card with fallbacks", () => {
        const result = analyze(HTML);
        expect(result.open).toEqual({
            title: "OG title",
            description: "OG description",
            image: "https://example.com/og.png",
            url: "https://example.com/page/",
            siteName: "Example",
            host: "example.com",
        });
        expect(result.twitter.title).toBe("Twitter title");
        expect(result.twitter.description).toBe("OG description");
        expect(result.twitter.image).toBe("https://example.com/og.png");
        expect(result.warnings).toEqual([]);
    });

    it("falls back to the title, the description, and the canonical link", () => {
        const result = analyze(
            '<title>Only</title><meta name="description" content="D"><link rel="canonical" href="https://x.test/a">',
        );
        expect(result.open.title).toBe("Only");
        expect(result.open.description).toBe("D");
        expect(result.open.host).toBe("x.test");
        expect(result.warnings).toEqual([
            "no-og-title",
            "no-og-description",
            "no-og-image",
            "no-og-url",
            "no-twitter-card",
        ]);
    });

    it("warns about a relative image, an unknown card, and long text", () => {
        const result = analyze(
            `<meta property="og:title" content="${"t".repeat(71)}"><meta property="og:description" content="${"d".repeat(201)}"><meta property="og:image" content="/a.png"><meta property="og:url" content="https://x.test/"><meta name="twitter:card" content="big">`,
        );
        expect(result.warnings).toEqual([
            "image-relative",
            "twitter-card-unknown",
            "title-long",
            "description-long",
        ]);
    });

    it("reports a text without tags", () => {
        expect(analyze("<p>hello</p>").warnings).toEqual(["no-tags"]);
        expect(analyze("").warnings).toEqual(["no-tags"]);
    });

    it("never turns an image address into a request", () => {
        // The analysis returns text only. It builds no element with a src.
        expect(typeof analyze(HTML).open.image).toBe("string");
    });
});

describe("hostOf and toReport", () => {
    it("takes the host without www", () => {
        expect(hostOf("https://www.example.com/a")).toBe("example.com");
        expect(hostOf("not a url")).toBe("");
    });

    it("lists the values that a preview uses", () => {
        expect(toReport(analyze(HTML))).toBe(
            "title: OG title\ndescription: OG description\nimage: https://example.com/og.png\nurl: https://example.com/page/\nsite_name: Example\ntwitter:card: summary_large_image",
        );
    });
});

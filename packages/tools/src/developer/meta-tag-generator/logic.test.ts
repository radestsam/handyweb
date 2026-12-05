import { describe, expect, it } from "vitest";
import { buildMetaTags, checkMeta, escapeAttribute, length, type MetaSpec } from "./logic";

const spec: MetaSpec = {
    title: "HandyWeb Tools",
    description:
        "Free browser tools that run on your device. Nothing you type or open is uploaded.",
    canonical: "https://handyweb.ir/en/",
    index: true,
    follow: true,
    viewport: true,
    themeColor: "#1a73e8",
    siteName: "HandyWeb",
    ogType: "website",
    ogImage: "https://handyweb.ir/og.png",
    ogLocale: "fa_IR",
    twitterCard: "summary_large_image",
    twitterSite: "handyweb",
};

describe("buildMetaTags", () => {
    it("writes the head tags in a fixed order", () => {
        const tags = buildMetaTags(spec).split("\n");
        expect(tags[0]).toBe('<meta charset="utf-8">');
        expect(tags).toContain("<title>HandyWeb Tools</title>");
        expect(tags).toContain('<link rel="canonical" href="https://handyweb.ir/en/">');
        expect(tags).toContain('<meta property="og:locale" content="fa_IR">');
        expect(tags).toContain('<meta name="twitter:card" content="summary_large_image">');
        expect(tags).toContain('<meta name="twitter:site" content="@handyweb">');
    });

    it("omits robots when the page is indexable and followable", () => {
        expect(buildMetaTags(spec)).not.toContain('name="robots"');
        expect(buildMetaTags({ ...spec, index: false })).toContain(
            '<meta name="robots" content="noindex, follow">',
        );
        expect(buildMetaTags({ ...spec, index: false, follow: false })).toContain(
            'content="noindex, nofollow"',
        );
    });

    it("escapes quotes and angle brackets", () => {
        const tags = buildMetaTags({ ...spec, title: "A <b> & B", description: 'Say "hi"' });
        expect(tags).toContain("<title>A &lt;b&gt; &amp; B</title>");
        expect(tags).toContain('content="Say &quot;hi&quot;"');
        expect(escapeAttribute('"<&>')).toBe("&quot;&lt;&amp;&gt;");
    });

    it("falls back to the summary card without an image", () => {
        const tags = buildMetaTags({ ...spec, ogImage: "" });
        expect(tags).toContain('<meta name="twitter:card" content="summary">');
        expect(tags).not.toContain("og:image");
    });

    it("skips an invalid locale and an invalid color", () => {
        const tags = buildMetaTags({ ...spec, ogLocale: "fa", themeColor: "blue" });
        expect(tags).not.toContain("og:locale");
        expect(tags).not.toContain("theme-color");
    });
});

describe("checkMeta", () => {
    it("passes a complete spec", () => {
        expect(checkMeta(spec)).toEqual([]);
    });

    it("flags missing and long fields", () => {
        expect(checkMeta({ ...spec, title: "", description: "" })).toEqual([
            "no-title",
            "no-description",
        ]);
        expect(checkMeta({ ...spec, title: "x".repeat(61) })).toContain("title-long");
        expect(checkMeta({ ...spec, description: "short" })).toContain("description-short");
        expect(checkMeta({ ...spec, description: "x".repeat(161) })).toContain("description-long");
    });

    it("flags relative URLs, a missing image, and bad values", () => {
        expect(checkMeta({ ...spec, canonical: "/en/" })).toContain("canonical-relative");
        expect(checkMeta({ ...spec, ogImage: "/og.png" })).toContain("image-relative");
        expect(checkMeta({ ...spec, ogImage: "" })).toContain("no-image");
        expect(checkMeta({ ...spec, themeColor: "red" })).toContain("bad-color");
        expect(checkMeta({ ...spec, ogLocale: "farsi" })).toContain("bad-locale");
    });
});

describe("length", () => {
    it("counts a surrogate pair as one character", () => {
        expect(length("a😀")).toBe(2);
        expect(length("  ab  ")).toBe(2);
    });
});

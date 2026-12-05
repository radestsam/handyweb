import { describe, expect, it } from "vitest";
import { buildUtm, readUrl, type UtmSpec } from "./logic";

const spec = (over: Partial<UtmSpec> = {}): UtmSpec => ({
    url: "https://example.com/landing",
    source: "newsletter",
    medium: "email",
    campaign: "spring_sale",
    term: "",
    content: "",
    id: "",
    lowercase: false,
    ...over,
});

describe("buildUtm", () => {
    it("adds the parameters in a fixed order", () => {
        expect(buildUtm(spec({ term: "shoes", content: "hero", id: "42" }))).toEqual({
            url: "https://example.com/landing?utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale&utm_id=42&utm_term=shoes&utm_content=hero",
            warnings: [],
        });
    });

    it("keeps other parameters and the hash", () => {
        const result = buildUtm(spec({ url: "https://example.com/a?ref=1&x=a%20b#top" }));
        expect(result.url).toBe(
            "https://example.com/a?ref=1&x=a%20b&utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale#top",
        );
    });

    it("replaces utm parameters that are already in the URL", () => {
        const result = buildUtm(spec({ url: "https://example.com/?utm_source=old&a=1" }));
        expect(result.url).toBe(
            "https://example.com/?a=1&utm_source=newsletter&utm_medium=email&utm_campaign=spring_sale",
        );
        expect(result.warnings).toEqual(["replaced"]);
    });

    it("encodes a space as %20 and warns about it", () => {
        const result = buildUtm(spec({ campaign: "spring sale" }));
        expect(result.url).toContain("utm_campaign=spring%20sale");
        expect(result.warnings).toEqual(["has-space"]);
    });

    it("encodes Persian text", () => {
        expect(buildUtm(spec({ campaign: "عید" })).url).toContain(
            "utm_campaign=%D8%B9%DB%8C%D8%AF",
        );
    });

    it("warns about missing required values and mixed case", () => {
        expect(buildUtm(spec({ source: "", medium: "", campaign: "" })).warnings).toEqual([
            "no-source",
            "no-medium",
            "no-campaign",
        ]);
        expect(buildUtm(spec({ source: "Email" })).warnings).toEqual(["mixed-case"]);
        const lower = buildUtm(spec({ source: "Email", lowercase: true }));
        expect(lower.warnings).toEqual([]);
        expect(lower.url).toContain("utm_source=email");
    });

    it("adds https:// when the scheme is missing and rejects other schemes", () => {
        expect(
            buildUtm(spec({ url: "example.com/x" })).url.startsWith("https://example.com/x?"),
        ).toBe(true);
        expect(buildUtm(spec({ url: "javascript:alert(1)" }))).toEqual({
            url: "",
            warnings: ["bad-url"],
        });
        expect(buildUtm(spec({ url: "" })).warnings).toEqual(["bad-url"]);
    });
});

describe("readUrl", () => {
    it("reads http and https only", () => {
        expect(readUrl("ftp://x.test/")).toBeNull();
        expect(readUrl("http://x.test/")?.hostname).toBe("x.test");
    });
});

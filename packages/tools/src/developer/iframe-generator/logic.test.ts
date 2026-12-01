import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { buildIframe, embedUrl, type IframeSpec } from "./logic";

const spec: IframeSpec = {
    url: "https://example.com/map",
    title: "Office map",
    responsive: false,
    width: "600",
    height: "400",
    ratio: "16/9",
    lazy: true,
    sandbox: false,
    flags: [],
    permissions: [],
};

describe("embedUrl", () => {
    it("turns YouTube links into privacy-enhanced embed links", () => {
        expect(embedUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=42s")).toBe(
            "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?start=42",
        );
        expect(embedUrl("https://youtu.be/dQw4w9WgXcQ")).toBe(
            "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ",
        );
        expect(embedUrl("https://youtube.com/shorts/abcDEF123")).toBe(
            "https://www.youtube-nocookie.com/embed/abcDEF123",
        );
    });

    it("turns Aparat links into embed links", () => {
        expect(embedUrl("https://www.aparat.com/v/abc12")).toBe(
            "https://www.aparat.com/video/video/embed/videohash/abc12/vt/frame",
        );
    });

    it("keeps other links, and rejects bad ones", () => {
        expect(embedUrl("https://example.com/a?b=1")).toBe("https://example.com/a?b=1");
        expect(() => embedUrl("example.com")).toThrow(ToolFailure);
        expect(() => embedUrl("javascript:alert(1)")).toThrow(ToolFailure);
    });
});

describe("buildIframe", () => {
    it("writes a fixed-size iframe with a title and lazy loading", () => {
        expect(buildIframe(spec)).toBe(
            '<iframe src="https://example.com/map" title="Office map" width="600" height="400" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" style="border: 0"></iframe>\n',
        );
    });

    it("writes a responsive box, sandbox flags, and permissions", () => {
        const html = buildIframe({
            ...spec,
            responsive: true,
            ratio: "4 / 3",
            sandbox: true,
            flags: ["allow-scripts", "allow-same-origin"],
            permissions: ["fullscreen", "autoplay", "picture-in-picture"],
        });
        expect(html).toContain('<div style="aspect-ratio: 4 / 3; width: 100%;">');
        expect(html).toContain('sandbox="allow-scripts allow-same-origin"');
        expect(html).toContain('allow="autoplay; picture-in-picture" allowfullscreen');
        expect(html).not.toContain("width=");
    });

    it("escapes the title and gives an empty sandbox for the strictest mode", () => {
        const html = buildIframe({ ...spec, title: 'A "quoted" & title', sandbox: true });
        expect(html).toContain('title="A &quot;quoted&quot; &amp; title"');
        expect(html).toContain('sandbox=""');
    });
});

import { describe, expect, it } from "vitest";
import { buildManifest, checkManifest, htmlTags, parseIcons, type ManifestSpec } from "./logic";

const spec: ManifestSpec = {
    name: "HandyWeb Tools",
    shortName: "HandyWeb",
    description: "",
    startUrl: "/fa/",
    scope: "/fa/",
    display: "standalone",
    themeColor: "#1a73e8",
    backgroundColor: "#ffffff",
    lang: "fa",
    dir: "rtl",
    icons: "/icons/icon-192.png\n/icons/icon-512.png",
    maskable: false,
};

describe("parseIcons", () => {
    it("reads sizes and types from file names", () => {
        expect(parseIcons("/a/icon-192.png, logo.svg, /b/x512x512.webp", true)).toEqual([
            { src: "/a/icon-192.png", sizes: "192x192", type: "image/png" },
            { src: "/a/icon-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
            { src: "logo.svg", sizes: "any", type: "image/svg+xml" },
            { src: "logo.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
            { src: "/b/x512x512.webp", sizes: "512x512", type: "image/webp" },
            { src: "/b/x512x512.webp", sizes: "512x512", type: "image/webp", purpose: "maskable" },
        ]);
    });
});

describe("buildManifest", () => {
    it("writes the fields in order and leaves out empty ones", () => {
        const manifest = buildManifest(spec);
        expect(Object.keys(manifest)).toEqual([
            "name",
            "short_name",
            "start_url",
            "scope",
            "display",
            "lang",
            "dir",
            "theme_color",
            "background_color",
            "icons",
        ]);
        expect(manifest["dir"]).toBe("rtl");
        expect(buildManifest({ ...spec, shortName: "", dir: "auto" })).toMatchObject({
            short_name: "HandyWeb Tools",
        });
    });
});

describe("checkManifest", () => {
    it("finds missing and wrong fields", () => {
        expect(checkManifest(spec)).toEqual([]);
        expect(checkManifest({ ...spec, name: "", shortName: "" })).toEqual(["no-name"]);
        expect(checkManifest({ ...spec, shortName: "A long short name" })).toEqual([
            "short-name-long",
        ]);
        expect(checkManifest({ ...spec, icons: "/icon-64.png" })).toEqual(["no-192", "no-512"]);
        expect(checkManifest({ ...spec, icons: "/logo.svg" })).toEqual([]);
        expect(checkManifest({ ...spec, themeColor: "blue" })).toEqual(["bad-color"]);
        expect(checkManifest({ ...spec, scope: "/en/" })).toEqual(["scope"]);
    });
});

describe("htmlTags", () => {
    it("links the manifest, the theme color, and an Apple icon", () => {
        expect(htmlTags(spec)).toBe(
            '<link rel="manifest" href="/manifest.webmanifest">\n<meta name="theme-color" content="#1a73e8">\n<link rel="apple-touch-icon" href="/icons/icon-192.png">',
        );
    });
});

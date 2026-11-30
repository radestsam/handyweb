/*
 * Builds a Web App Manifest (manifest.webmanifest) and the HTML tags that
 * link it, and checks the fields that browsers need to offer installation.
 */

export type Display = "standalone" | "fullscreen" | "minimal-ui" | "browser";
export type Direction = "auto" | "rtl" | "ltr";

export interface ManifestSpec {
    name: string;
    shortName: string;
    description: string;
    startUrl: string;
    scope: string;
    display: Display;
    themeColor: string;
    backgroundColor: string;
    lang: string;
    dir: Direction;
    /** Icon file names or paths; the size is read from the name (icon-192.png). */
    icons: string;
    /** Add a maskable copy of each icon. */
    maskable: boolean;
}

export type Warning = "no-name" | "short-name-long" | "no-192" | "no-512" | "bad-color" | "scope";

const COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

interface Icon {
    src: string;
    sizes: string;
    type: string;
    purpose?: string;
}

function iconType(src: string): string {
    const extension = src.split("?")[0]?.split(".").pop()?.toLowerCase() ?? "";
    return extension === "svg"
        ? "image/svg+xml"
        : extension === "webp"
          ? "image/webp"
          : extension === "jpg" || extension === "jpeg"
            ? "image/jpeg"
            : "image/png";
}

export function parseIcons(text: string, maskable: boolean): Icon[] {
    const icons: Icon[] = [];
    for (const src of text
        .split(/[\n,]+/)
        .map((line) => line.trim())
        .filter(Boolean)) {
        const size = /(\d{2,4})(?:x\d{2,4})?(?=\D*$)/.exec(src.replace(/\.[a-z0-9]+$/i, ""))?.[1];
        const sizes = src.toLowerCase().endsWith(".svg")
            ? "any"
            : size
              ? `${size}x${size}`
              : "512x512";
        icons.push({ src, sizes, type: iconType(src) });
        if (maskable) icons.push({ src, sizes, type: iconType(src), purpose: "maskable" });
    }
    return icons;
}

export function buildManifest(spec: ManifestSpec): Record<string, unknown> {
    const manifest: Record<string, unknown> = {
        name: spec.name.trim(),
        short_name: spec.shortName.trim() || spec.name.trim(),
    };
    if (spec.description.trim()) manifest["description"] = spec.description.trim();
    manifest["start_url"] = spec.startUrl.trim() || "/";
    if (spec.scope.trim()) manifest["scope"] = spec.scope.trim();
    manifest["display"] = spec.display;
    if (spec.lang.trim()) manifest["lang"] = spec.lang.trim();
    if (spec.dir !== "auto") manifest["dir"] = spec.dir;
    if (COLOR.test(spec.themeColor.trim())) manifest["theme_color"] = spec.themeColor.trim();
    if (COLOR.test(spec.backgroundColor.trim()))
        manifest["background_color"] = spec.backgroundColor.trim();
    manifest["icons"] = parseIcons(spec.icons, spec.maskable);
    return manifest;
}

export function checkManifest(spec: ManifestSpec): Warning[] {
    const warnings: Warning[] = [];
    if (spec.name.trim() === "") warnings.push("no-name");
    if ([...(spec.shortName.trim() || spec.name.trim())].length > 12)
        warnings.push("short-name-long");
    const sizes = parseIcons(spec.icons, false).map((icon) => icon.sizes);
    const hasAny = sizes.includes("any");
    if (!hasAny && !sizes.includes("192x192")) warnings.push("no-192");
    if (!hasAny && !sizes.includes("512x512")) warnings.push("no-512");
    for (const color of [spec.themeColor, spec.backgroundColor]) {
        if (color.trim() !== "" && !COLOR.test(color.trim())) {
            warnings.push("bad-color");
            break;
        }
    }
    const start = spec.startUrl.trim() || "/";
    if (spec.scope.trim() && !start.startsWith(spec.scope.trim())) warnings.push("scope");
    return warnings;
}

export function htmlTags(spec: ManifestSpec): string {
    const lines = ['<link rel="manifest" href="/manifest.webmanifest">'];
    if (COLOR.test(spec.themeColor.trim()))
        lines.push(`<meta name="theme-color" content="${spec.themeColor.trim()}">`);
    const apple = parseIcons(spec.icons, false).find(
        (icon) => icon.sizes === "192x192" || icon.sizes === "180x180",
    );
    if (apple)
        lines.push(`<link rel="apple-touch-icon" href="${apple.src.replace(/"/g, "&quot;")}">`);
    return lines.join("\n");
}

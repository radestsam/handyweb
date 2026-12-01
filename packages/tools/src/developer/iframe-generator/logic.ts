import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Writes the HTML of an <iframe>: a fixed size or a responsive box, a title
 * for screen readers, lazy loading, sandbox flags, and permissions. YouTube
 * and Aparat page links become their embed links. The tool never loads the
 * URL.
 */

export const SANDBOX_FLAGS = [
    "allow-scripts",
    "allow-same-origin",
    "allow-forms",
    "allow-popups",
    "allow-presentation",
    "allow-downloads",
] as const;
export type SandboxFlag = (typeof SANDBOX_FLAGS)[number];

export const PERMISSIONS = [
    "fullscreen",
    "autoplay",
    "encrypted-media",
    "picture-in-picture",
    "clipboard-write",
] as const;
export type Permission = (typeof PERMISSIONS)[number];

export interface IframeSpec {
    url: string;
    title: string;
    responsive: boolean;
    width: string;
    height: string;
    /** For a responsive box, for example 16/9. */
    ratio: string;
    lazy: boolean;
    sandbox: boolean;
    flags: SandboxFlag[];
    permissions: Permission[];
}

/** Turns a YouTube or Aparat page link into its embed link. Other links stay as they are. */
export function embedUrl(input: string): string {
    let url: URL;
    try {
        url = new URL(input.trim());
    } catch {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "نشانی معتبر نیست. نشانی کامل با https:// بنویسید.",
                en: "The URL is not valid. Type a full URL with https://.",
            },
            "url",
        );
    }
    if (url.protocol !== "https:" && url.protocol !== "http:") {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "تنها نشانی‌های http و https پذیرفته می‌شوند.",
                en: "Only http and https URLs are accepted.",
            },
            "scheme",
        );
    }
    const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
    let youtube: string | null = null;
    if (host === "youtu.be") youtube = url.pathname.slice(1);
    else if (host === "youtube.com" && url.pathname === "/watch")
        youtube = url.searchParams.get("v");
    else if (host === "youtube.com" && /^\/(shorts|live)\//.test(url.pathname))
        youtube = url.pathname.split("/")[2] ?? null;
    if (youtube && /^[\w-]{6,}$/.test(youtube)) {
        const start = url.searchParams.get("t")?.replace(/s$/, "");
        return `https://www.youtube-nocookie.com/embed/${youtube}${start && /^\d+$/.test(start) ? `?start=${start}` : ""}`;
    }
    const aparat = host === "aparat.com" ? /^\/v\/([\w]+)/.exec(url.pathname)?.[1] : undefined;
    if (aparat) return `https://www.aparat.com/video/video/embed/videohash/${aparat}/vt/frame`;
    return url.href;
}

function attribute(name: string, value: string): string {
    return ` ${name}="${value.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"`;
}

export function buildIframe(spec: IframeSpec): string {
    const src = embedUrl(spec.url);
    let attributes =
        attribute("src", src) + attribute("title", spec.title.trim() || "Embedded content");
    if (!spec.responsive) {
        if (/^\d+$/.test(spec.width.trim())) attributes += attribute("width", spec.width.trim());
        if (/^\d+$/.test(spec.height.trim())) attributes += attribute("height", spec.height.trim());
    }
    if (spec.lazy) attributes += attribute("loading", "lazy");
    if (spec.sandbox) attributes += attribute("sandbox", spec.flags.join(" "));
    if (spec.permissions.length) {
        const allow = spec.permissions.filter((p) => p !== "fullscreen").join("; ");
        if (allow) attributes += attribute("allow", allow);
        if (spec.permissions.includes("fullscreen")) attributes += " allowfullscreen";
    }
    attributes += attribute("referrerpolicy", "strict-origin-when-cross-origin");
    if (!spec.responsive) return `<iframe${attributes} style="border: 0"></iframe>\n`;
    const ratio = /^\s*\d+(\.\d+)?\s*\/\s*\d+(\.\d+)?\s*$/.test(spec.ratio)
        ? spec.ratio.replace(/\s+/g, " ").trim()
        : "16 / 9";
    return `<div style="aspect-ratio: ${ratio}; width: 100%;">\n  <iframe${attributes} style="border: 0; width: 100%; height: 100%;"></iframe>\n</div>\n`;
}

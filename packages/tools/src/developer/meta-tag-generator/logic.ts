/*
 * Builds the HTML head tags for search results and social sharing: title,
 * description, canonical link, robots, Open Graph, and Twitter Card. It also
 * checks the lengths that search engines often shorten. The limits are
 * common guidance, not a promise of how a search engine shows a page.
 */

export type OgType = "website" | "article";
export type TwitterCard = "summary" | "summary_large_image";

export interface MetaSpec {
    title: string;
    description: string;
    canonical: string;
    /** Allow search engines to index the page. */
    index: boolean;
    /** Allow search engines to follow the links of the page. */
    follow: boolean;
    viewport: boolean;
    themeColor: string;
    siteName: string;
    ogType: OgType;
    ogImage: string;
    /** Open Graph locale, for example fa_IR. */
    ogLocale: string;
    twitterCard: TwitterCard;
    /** Twitter handle of the site, with or without the @ sign. */
    twitterSite: string;
}

export type Warning =
    | "no-title"
    | "title-long"
    | "no-description"
    | "description-short"
    | "description-long"
    | "canonical-relative"
    | "image-relative"
    | "no-image"
    | "bad-color"
    | "bad-locale";

export const TITLE_MAX = 60;
export const DESCRIPTION_MIN = 70;
export const DESCRIPTION_MAX = 160;

const COLOR = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
const LOCALE = /^[a-z]{2,3}_[A-Z]{2}$/;
const ABSOLUTE = /^https?:\/\//i;

/** Length in characters, where a surrogate pair counts as one. */
export function length(text: string): number {
    return Array.from(text.trim()).length;
}

export function escapeAttribute(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
}

function escapeText(text: string): string {
    return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function handle(value: string): string {
    const bare = value.trim().replace(/^@+/, "");
    return bare === "" ? "" : `@${bare}`;
}

export function checkMeta(spec: MetaSpec): Warning[] {
    const warnings: Warning[] = [];
    const title = length(spec.title);
    const description = length(spec.description);
    if (title === 0) warnings.push("no-title");
    else if (title > TITLE_MAX) warnings.push("title-long");
    if (description === 0) warnings.push("no-description");
    else if (description < DESCRIPTION_MIN) warnings.push("description-short");
    else if (description > DESCRIPTION_MAX) warnings.push("description-long");
    const canonical = spec.canonical.trim();
    if (canonical !== "" && !ABSOLUTE.test(canonical)) warnings.push("canonical-relative");
    const image = spec.ogImage.trim();
    if (image === "") warnings.push("no-image");
    else if (!ABSOLUTE.test(image)) warnings.push("image-relative");
    const color = spec.themeColor.trim();
    if (color !== "" && !COLOR.test(color)) warnings.push("bad-color");
    const locale = spec.ogLocale.trim();
    if (locale !== "" && !LOCALE.test(locale)) warnings.push("bad-locale");
    return warnings;
}

export function buildMetaTags(spec: MetaSpec): string {
    const lines: string[] = ['<meta charset="utf-8">'];
    if (spec.viewport)
        lines.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
    const title = spec.title.trim();
    const description = spec.description.trim();
    const canonical = spec.canonical.trim();
    const image = spec.ogImage.trim();
    const meta = (name: string, content: string, key: "name" | "property" = "name") =>
        lines.push(`<meta ${key}="${name}" content="${escapeAttribute(content)}">`);

    if (title) lines.push(`<title>${escapeText(title)}</title>`);
    if (description) meta("description", description);
    if (canonical) lines.push(`<link rel="canonical" href="${escapeAttribute(canonical)}">`);
    if (!spec.index || !spec.follow)
        meta(
            "robots",
            `${spec.index ? "index" : "noindex"}, ${spec.follow ? "follow" : "nofollow"}`,
        );
    if (COLOR.test(spec.themeColor.trim())) meta("theme-color", spec.themeColor.trim());

    meta("og:type", spec.ogType, "property");
    if (title) meta("og:title", title, "property");
    if (description) meta("og:description", description, "property");
    if (canonical) meta("og:url", canonical, "property");
    if (spec.siteName.trim()) meta("og:site_name", spec.siteName.trim(), "property");
    if (LOCALE.test(spec.ogLocale.trim())) meta("og:locale", spec.ogLocale.trim(), "property");
    if (image) meta("og:image", image, "property");

    meta("twitter:card", image ? spec.twitterCard : "summary");
    if (title) meta("twitter:title", title);
    if (description) meta("twitter:description", description);
    if (image) meta("twitter:image", image);
    if (handle(spec.twitterSite)) meta("twitter:site", handle(spec.twitterSite));
    return lines.join("\n");
}

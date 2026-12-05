/*
 * Reads Open Graph and Twitter Card tags from pasted HTML and works out what
 * a link preview would show. The HTML is parsed into an inert document: no
 * script runs and no image loads. The tool never opens the image URL, so a
 * pasted address does not cause a request.
 */

export interface Tags {
    og: Record<string, string>;
    twitter: Record<string, string>;
    title: string;
    description: string;
    canonical: string;
}

export interface Card {
    title: string;
    description: string;
    image: string;
    url: string;
    siteName: string;
    /** The host of the URL, without www. */
    host: string;
}

export type WarningCode =
    | "no-tags"
    | "no-og-title"
    | "no-og-description"
    | "no-og-image"
    | "no-og-url"
    | "image-relative"
    | "no-twitter-card"
    | "twitter-card-unknown"
    | "title-long"
    | "description-long";

export interface Analysis {
    tags: Tags;
    open: Card;
    twitter: Card & { card: string };
    warnings: WarningCode[];
}

export const TITLE_LONG = 70;
export const DESCRIPTION_LONG = 200;
const CARDS = ["summary", "summary_large_image", "app", "player"];

export function parseTags(html: string): Tags {
    const tags: Tags = { og: {}, twitter: {}, title: "", description: "", canonical: "" };
    if (html.trim() === "") return tags;
    const doc = new DOMParser().parseFromString(html, "text/html");
    for (const meta of Array.from(doc.querySelectorAll("meta"))) {
        const key = (meta.getAttribute("property") ?? meta.getAttribute("name") ?? "")
            .trim()
            .toLowerCase();
        const content = (meta.getAttribute("content") ?? "").trim();
        if (key === "" || content === "") continue;
        // The first tag of a name wins, as in the common link preview crawlers.
        if (key.startsWith("og:")) tags.og[key.slice(3)] ??= content;
        else if (key.startsWith("twitter:")) tags.twitter[key.slice(8)] ??= content;
        else if (key === "description") tags.description ||= content;
    }
    tags.title = (doc.querySelector("title")?.textContent ?? "").replace(/\s+/g, " ").trim();
    tags.canonical = (
        doc.querySelector('link[rel~="canonical"]')?.getAttribute("href") ?? ""
    ).trim();
    return tags;
}

export function hostOf(address: string): string {
    try {
        return new URL(address).hostname.replace(/^www\./, "");
    } catch {
        return "";
    }
}

export function analyze(html: string): Analysis {
    const tags = parseTags(html);
    const url = tags.og.url ?? tags.canonical;
    const open: Card = {
        title: tags.og.title ?? tags.title,
        description: tags.og.description ?? tags.description,
        image: tags.og.image ?? "",
        url,
        siteName: tags.og.site_name ?? "",
        host: hostOf(url),
    };
    // The Twitter card falls back to the Open Graph tags when a tag is missing.
    const twitter = {
        card: tags.twitter.card ?? "",
        title: tags.twitter.title ?? open.title,
        description: tags.twitter.description ?? open.description,
        image: tags.twitter.image ?? open.image,
        url,
        siteName: tags.twitter.site ?? "",
        host: open.host,
    };
    const warnings: WarningCode[] = [];
    const any =
        Object.keys(tags.og).length > 0 ||
        Object.keys(tags.twitter).length > 0 ||
        tags.title !== "" ||
        tags.description !== "";
    if (!any) {
        warnings.push("no-tags");
    } else {
        if (!tags.og.title) warnings.push("no-og-title");
        if (!tags.og.description) warnings.push("no-og-description");
        if (!tags.og.image) warnings.push("no-og-image");
        else if (!/^https?:\/\//i.test(tags.og.image)) warnings.push("image-relative");
        if (!tags.og.url) warnings.push("no-og-url");
        if (!tags.twitter.card) warnings.push("no-twitter-card");
        else if (!CARDS.includes(tags.twitter.card)) warnings.push("twitter-card-unknown");
        if (Array.from(open.title).length > TITLE_LONG) warnings.push("title-long");
        if (Array.from(open.description).length > DESCRIPTION_LONG)
            warnings.push("description-long");
    }
    return { tags, open, twitter, warnings };
}

/** The values that a preview would use, as plain text lines. */
export function toReport(analysis: Analysis): string {
    const { open, twitter } = analysis;
    const lines: Array<[string, string]> = [
        ["title", open.title],
        ["description", open.description],
        ["image", open.image],
        ["url", open.url],
        ["site_name", open.siteName],
        ["twitter:card", twitter.card],
    ];
    return lines
        .filter(([, value]) => value !== "")
        .map(([name, value]) => `${name}: ${value}`)
        .join("\n");
}

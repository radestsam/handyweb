/*
 * Adds UTM campaign parameters to a URL. Existing utm_ parameters are
 * replaced. Other query parameters and the hash stay as they are. Values are
 * percent-encoded with %20 for a space, not +.
 */

export interface UtmSpec {
    url: string;
    source: string;
    medium: string;
    campaign: string;
    term: string;
    content: string;
    id: string;
    /** Convert every value to lowercase. Analytics tools count "Email" and "email" as two values. */
    lowercase: boolean;
}

export type Warning =
    "bad-url" | "no-source" | "no-medium" | "no-campaign" | "mixed-case" | "replaced" | "has-space";

export interface UtmResult {
    /** The tagged URL, or an empty string when the URL cannot be read. */
    url: string;
    warnings: Warning[];
}

const FIELDS = [
    ["source", "utm_source"],
    ["medium", "utm_medium"],
    ["campaign", "utm_campaign"],
    ["id", "utm_id"],
    ["term", "utm_term"],
    ["content", "utm_content"],
] as const;

/** Reads a URL, and adds https:// when there is no scheme. Returns null when it cannot be read. */
export function readUrl(text: string): URL | null {
    const trimmed = text.trim();
    if (trimmed === "") return null;
    const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    try {
        const url = new URL(withScheme);
        return url.protocol === "http:" || url.protocol === "https:" ? url : null;
    } catch {
        return null;
    }
}

export function buildUtm(spec: UtmSpec): UtmResult {
    const url = readUrl(spec.url);
    if (!url) return { url: "", warnings: ["bad-url"] };
    const warnings: Warning[] = [];
    const values = FIELDS.map(([key, name]) => {
        const raw = spec[key].trim();
        return [name, spec.lowercase ? raw.toLowerCase() : raw] as const;
    });
    const used = values.filter(([, value]) => value !== "");
    if (spec.source.trim() === "") warnings.push("no-source");
    if (spec.medium.trim() === "") warnings.push("no-medium");
    if (spec.campaign.trim() === "") warnings.push("no-campaign");
    if (!spec.lowercase && used.some(([, value]) => value !== value.toLowerCase()))
        warnings.push("mixed-case");
    if (used.some(([, value]) => /\s/.test(value))) warnings.push("has-space");

    const kept: Array<[string, string]> = [];
    let replaced = false;
    for (const [name, value] of url.searchParams) {
        if (name.toLowerCase().startsWith("utm_")) replaced = true;
        else kept.push([name, value]);
    }
    if (replaced) warnings.push("replaced");
    const query = [...kept, ...used]
        .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`)
        .join("&");
    const base = `${url.origin}${url.pathname}`;
    return { url: `${base}${query ? `?${query}` : ""}${url.hash}`, warnings };
}

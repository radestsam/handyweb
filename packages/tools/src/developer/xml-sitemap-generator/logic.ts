/*
 * Builds an XML sitemap from a pasted list of URLs. Each line holds one URL
 * and, if wanted, a last modified date after a vertical bar. The tool does not
 * crawl a site. Search engines ignore the changefreq and priority fields, so
 * the tool does not write them.
 */

export interface SitemapSpec {
    /** One URL on each line, as `URL` or `URL | 2026-12-01`. */
    urls: string;
    /** Last modified date for the lines that have none. Empty for none. */
    defaultLastmod: string;
}

export type WarningCode =
    | "bad-url"
    | "bad-date"
    | "other-host"
    | "duplicate"
    | "too-many"
    | "too-large"
    | "long-url"
    | "fragment";

export interface Warning {
    code: WarningCode;
    /** The 1-based line of the pasted list, or 0 for the whole list. */
    line: number;
}

export interface Entry {
    loc: string;
    lastmod: string;
}

export interface SitemapResult {
    xml: string;
    entries: Entry[];
    warnings: Warning[];
}

/** Limits of the sitemap protocol for one file. */
export const MAX_URLS = 50_000;
export const MAX_BYTES = 50 * 1024 * 1024;
const MAX_URL_LENGTH = 2048;

const DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:\d{2}))?$/;

export function escapeXml(text: string): string {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;");
}

function validDate(text: string): boolean {
    return DATE.test(text) && !Number.isNaN(Date.parse(text));
}

export function buildSitemap(spec: SitemapSpec): SitemapResult {
    const warnings: Warning[] = [];
    const entries: Entry[] = [];
    const seen = new Set<string>();
    const fallback = spec.defaultLastmod.trim();
    if (fallback !== "" && !validDate(fallback)) warnings.push({ code: "bad-date", line: 0 });
    let host = "";

    spec.urls.split(/\r?\n/).forEach((raw, index) => {
        const line = index + 1;
        const text = raw.trim();
        if (text === "") return;
        const bar = text.indexOf("|");
        const address = (bar < 0 ? text : text.slice(0, bar)).trim();
        const date = bar < 0 ? "" : text.slice(bar + 1).trim();
        let url: URL;
        try {
            url = new URL(address);
            if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("scheme");
        } catch {
            warnings.push({ code: "bad-url", line });
            return;
        }
        if (url.hash !== "") warnings.push({ code: "fragment", line });
        url.hash = "";
        const loc = url.href;
        if (loc.length > MAX_URL_LENGTH) warnings.push({ code: "long-url", line });
        if (host === "") host = url.host;
        else if (url.host !== host) warnings.push({ code: "other-host", line });
        if (seen.has(loc)) {
            warnings.push({ code: "duplicate", line });
            return;
        }
        seen.add(loc);
        let lastmod = fallback !== "" && validDate(fallback) ? fallback : "";
        if (date !== "") {
            if (validDate(date)) lastmod = date;
            else warnings.push({ code: "bad-date", line });
        }
        entries.push({ loc, lastmod });
    });

    if (entries.length > MAX_URLS) warnings.push({ code: "too-many", line: 0 });
    const body = entries
        .map(
            (entry) =>
                `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>${
                    entry.lastmod ? `\n    <lastmod>${entry.lastmod}</lastmod>` : ""
                }\n  </url>`,
        )
        .join("\n");
    const xml =
        entries.length === 0
            ? ""
            : `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
    if (new TextEncoder().encode(xml).length > MAX_BYTES)
        warnings.push({ code: "too-large", line: 0 });
    return { xml, entries, warnings };
}

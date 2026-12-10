import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import type { APIRoute } from "astro";
import {
    LANGUAGE_TAG,
    LOCALES,
    localePath,
    nonEmptyCategories,
    toolsInCategory,
} from "@handyweb/core";
import { categories, tools } from "../i18n/tools";

/*
 * The sitemap lists the canonical page of every published tool, every
 * non-empty category, and the static pages, once per locale, with hreflang
 * alternates. Alias pages and drafts are not in it (plan section 14).
 */
/* The build runs inside `apps/web` or at the repository root. Walk up from the working folder. */
function findToolsDir(): string | undefined {
    for (let dir = process.cwd(); ; dir = dirname(dir)) {
        const candidate = join(dir, "packages", "tools", "src");
        if (existsSync(candidate)) return `${candidate}/`;
        if (dirname(dir) === dir) return undefined;
    }
}

const TOOLS_DIR = findToolsDir();

/*
 * The date of the last commit that changed the folder of a tool, as an ISO
 * date. Returns undefined when the folder or git history is not there. A
 * sitemap without a date is better than a wrong date, because Google uses
 * `lastmod` only when it is accurate.
 */
function toolLastmod(id: string): string | undefined {
    if (!TOOLS_DIR) return undefined;
    const category = readdirSync(TOOLS_DIR, { withFileTypes: true }).find(
        (entry) => entry.isDirectory() && existsSync(`${TOOLS_DIR}${entry.name}/${id}`),
    );
    if (!category) return undefined;
    try {
        const date = execFileSync(
            "git",
            ["log", "-1", "--format=%cs", "--", `${TOOLS_DIR}${category.name}/${id}`],
            { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] },
        ).trim();
        return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : undefined;
    } catch {
        return undefined;
    }
}

const STATIC_PATHS = ["/", "/tools", "/about", "/privacy", "/opensource", "/contribute"];

export const GET: APIRoute = ({ site }) => {
    const base = site ?? new URL("https://handyweb.ir");
    const paths = [
        ...STATIC_PATHS,
        ...nonEmptyCategories(categories, tools)
            .filter((category) => toolsInCategory(tools, category.id).length > 0)
            .map((category) => `/categories/${category.slug}`),
        ...tools.map((tool) => `/tools/${tool.slug}`),
    ];

    const toolDates = new Map(tools.map((tool) => [`/tools/${tool.slug}`, toolLastmod(tool.id)]));

    const url = (path: string) =>
        LOCALES.map((locale) => {
            const alternates = LOCALES.map(
                (other) =>
                    `<xhtml:link rel="alternate" hreflang="${LANGUAGE_TAG[other]}" href="${new URL(localePath(other, path), base).href}"/>`,
            ).join("");
            const xDefault = `<xhtml:link rel="alternate" hreflang="x-default" href="${new URL(localePath("fa", path), base).href}"/>`;
            const date = toolDates.get(path);
            const lastmod = date ? `<lastmod>${date}</lastmod>` : "";
            return `<url><loc>${new URL(localePath(locale, path), base).href}</loc>${lastmod}${alternates}${xDefault}</url>`;
        }).join("");

    const body =
        `<?xml version="1.0" encoding="UTF-8"?>\n` +
        `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">` +
        paths.map(url).join("") +
        `</urlset>\n`;

    return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
};

import { LOCALES, publishedTools, type Locale, type ToolDefinition } from "@handyweb/core";
import { catalog } from "@handyweb/tools/catalog";
import { categories } from "@handyweb/tools/categories";

export const tools = publishedTools(catalog);
export { categories };

export function categoryOf(tool: ToolDefinition) {
    return categories.find((category) => category.id === tool.category);
}

/** One page per published tool and locale, plus a redirect page per alias. */
export function toolStaticPaths() {
    return LOCALES.flatMap((locale: Locale) =>
        tools.flatMap((tool) => [
            { params: { locale, slug: tool.slug }, props: { tool, alias: false } },
            ...tool.aliases.map((slug) => ({
                params: { locale, slug },
                props: { tool, alias: true },
            })),
        ]),
    );
}

/*
 * The tools that the home page shows, in this order. The site has no
 * analytics, so this is not a measured ranking. It is a hand-picked list of
 * the kinds of tool that people search for most often on the web: date
 * conversion, PDF and image work, QR codes, text counting, and calculators.
 * Review it against Search Console data when that data exists. Every id must
 * be a published tool: `featuredTools` throws at build time if one is missing.
 */
export const FEATURED = [
    "jalali-converter",
    "pdf-merge",
    "pdf-compress",
    "image-compressor",
    "images-to-pdf",
    "pdf-to-images",
    "image-resize",
    "image-converter",
    "qr-generator",
    "text-counter",
    "number-to-words",
    "percentage-calculator",
    "password-generator",
    "json-formatter",
    "unit-converter",
    "persian-normalizer",
] as const;

export function featuredTools(): ToolDefinition[] {
    return FEATURED.map((slug) => {
        const tool = tools.find((t) => t.slug === slug);
        if (!tool) throw new Error(`Featured tool "${slug}" is not a published tool.`);
        return tool;
    });
}

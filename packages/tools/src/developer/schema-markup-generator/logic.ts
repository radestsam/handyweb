/*
 * Builds schema.org JSON-LD for a small set of types and checks the fields.
 * The tool writes valid JSON-LD. It cannot tell whether a search engine will
 * show a rich result for the page.
 */

export type SchemaType =
    "Organization" | "WebSite" | "Article" | "Product" | "FAQPage" | "BreadcrumbList";

export type FieldKind = "text" | "textarea" | "url" | "urls" | "date" | "price" | "choice";

export interface FieldDef {
    key: string;
    kind: FieldKind;
    required?: boolean;
    options?: readonly string[];
}

export type Values = Record<string, string>;

export const SCHEMA_TYPES: readonly SchemaType[] = [
    "Organization",
    "WebSite",
    "Article",
    "Product",
    "FAQPage",
    "BreadcrumbList",
];

export const AVAILABILITY = ["InStock", "OutOfStock", "PreOrder"] as const;

export const FIELDS: Record<SchemaType, readonly FieldDef[]> = {
    Organization: [
        { key: "name", kind: "text", required: true },
        { key: "url", kind: "url" },
        { key: "logo", kind: "url" },
        { key: "sameAs", kind: "urls" },
    ],
    WebSite: [
        { key: "name", kind: "text", required: true },
        { key: "url", kind: "url", required: true },
        { key: "inLanguage", kind: "text" },
    ],
    Article: [
        { key: "headline", kind: "text", required: true },
        { key: "description", kind: "textarea" },
        { key: "image", kind: "url" },
        { key: "authorName", kind: "text", required: true },
        { key: "publisherName", kind: "text" },
        { key: "datePublished", kind: "date", required: true },
        { key: "dateModified", kind: "date" },
    ],
    Product: [
        { key: "name", kind: "text", required: true },
        { key: "description", kind: "textarea" },
        { key: "image", kind: "url" },
        { key: "sku", kind: "text" },
        { key: "brand", kind: "text" },
        { key: "price", kind: "price" },
        { key: "currency", kind: "text" },
        { key: "availability", kind: "choice", options: AVAILABILITY },
        { key: "url", kind: "url" },
    ],
    FAQPage: [{ key: "faq", kind: "textarea", required: true }],
    BreadcrumbList: [{ key: "crumbs", kind: "textarea", required: true }],
};

export type WarningCode =
    | "missing"
    | "bad-url"
    | "bad-date"
    | "bad-price"
    | "bad-currency"
    | "faq-incomplete"
    | "crumb-format";

export interface Warning {
    code: WarningCode;
    field: string;
}

const ABSOLUTE = /^https?:\/\/\S+$/i;
const DATE = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2})?(Z|[+-]\d{2}:\d{2})?)?$/;

function lines(text: string): string[] {
    return text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line !== "");
}

function value(values: Values, key: string): string {
    return (values[key] ?? "").trim();
}

function validDate(text: string): boolean {
    return DATE.test(text) && !Number.isNaN(Date.parse(text));
}

/** Question and answer blocks: blocks are split by a blank line, the first line is the question. */
export function parseFaq(text: string): { question: string; answer: string }[] {
    return text
        .split(/\r?\n\s*\r?\n/)
        .map((block) => lines(block))
        .filter((block) => block.length > 0)
        .map((block) => ({ question: block[0] ?? "", answer: block.slice(1).join(" ") }));
}

/** Breadcrumb lines in the form `Name | URL`. The URL of the last item may be empty. */
export function parseCrumbs(text: string): { name: string; url: string }[] {
    return lines(text).map((line) => {
        const bar = line.lastIndexOf("|");
        return bar < 0
            ? { name: line, url: "" }
            : { name: line.slice(0, bar).trim(), url: line.slice(bar + 1).trim() };
    });
}

export function checkSchema(type: SchemaType, values: Values): Warning[] {
    const found: Warning[] = [];
    for (const field of FIELDS[type]) {
        const text = value(values, field.key);
        if (text === "") {
            if (field.required) found.push({ code: "missing", field: field.key });
            continue;
        }
        if (field.kind === "url" && !ABSOLUTE.test(text))
            found.push({ code: "bad-url", field: field.key });
        if (field.kind === "urls" && lines(text).some((line) => !ABSOLUTE.test(line)))
            found.push({ code: "bad-url", field: field.key });
        if (field.kind === "date" && !validDate(text))
            found.push({ code: "bad-date", field: field.key });
        if (field.kind === "price" && !/^\d+(\.\d+)?$/.test(text))
            found.push({ code: "bad-price", field: field.key });
    }
    if (type === "Product") {
        const currency = value(values, "currency");
        if (value(values, "price") !== "" && !/^[A-Z]{3}$/.test(currency))
            found.push({ code: "bad-currency", field: "currency" });
    }
    if (type === "FAQPage" && parseFaq(value(values, "faq")).some((item) => item.answer === ""))
        found.push({ code: "faq-incomplete", field: "faq" });
    if (type === "BreadcrumbList") {
        const crumbs = parseCrumbs(value(values, "crumbs"));
        const bad = crumbs.some(
            (crumb, index) =>
                crumb.name === "" ||
                (crumb.url === "" ? index !== crumbs.length - 1 : !ABSOLUTE.test(crumb.url)),
        );
        if (bad) found.push({ code: "crumb-format", field: "crumbs" });
    }
    return found;
}

function put(target: Record<string, unknown>, key: string, content: unknown): void {
    if (content === "" || content === undefined) return;
    if (Array.isArray(content) && content.length === 0) return;
    target[key] = content;
}

export function buildSchema(type: SchemaType, values: Values): Record<string, unknown> {
    const v = (key: string) => value(values, key);
    const out: Record<string, unknown> = { "@context": "https://schema.org", "@type": type };
    if (type === "Organization") {
        put(out, "name", v("name"));
        put(out, "url", v("url"));
        put(out, "logo", v("logo"));
        put(out, "sameAs", lines(v("sameAs")));
    } else if (type === "WebSite") {
        put(out, "name", v("name"));
        put(out, "url", v("url"));
        put(out, "inLanguage", v("inLanguage"));
    } else if (type === "Article") {
        put(out, "headline", v("headline"));
        put(out, "description", v("description"));
        put(out, "image", v("image"));
        put(out, "author", v("authorName") && { "@type": "Person", name: v("authorName") });
        put(
            out,
            "publisher",
            v("publisherName") && { "@type": "Organization", name: v("publisherName") },
        );
        put(out, "datePublished", v("datePublished"));
        put(out, "dateModified", v("dateModified"));
    } else if (type === "Product") {
        put(out, "name", v("name"));
        put(out, "description", v("description"));
        put(out, "image", v("image"));
        put(out, "sku", v("sku"));
        put(out, "brand", v("brand") && { "@type": "Brand", name: v("brand") });
        if (v("price") !== "") {
            const offer: Record<string, unknown> = { "@type": "Offer", price: v("price") };
            put(offer, "priceCurrency", v("currency"));
            put(
                offer,
                "availability",
                v("availability") && `https://schema.org/${v("availability")}`,
            );
            put(offer, "url", v("url"));
            out.offers = offer;
        }
    } else if (type === "FAQPage") {
        out.mainEntity = parseFaq(v("faq")).map((item) => ({
            "@type": "Question",
            name: item.question,
            acceptedAnswer: { "@type": "Answer", text: item.answer },
        }));
    } else {
        out.itemListElement = parseCrumbs(v("crumbs")).map((crumb, index) => {
            const item: Record<string, unknown> = {
                "@type": "ListItem",
                position: index + 1,
                name: crumb.name,
            };
            put(item, "item", crumb.url);
            return item;
        });
    }
    return out;
}

/** The JSON-LD as a script tag. A "<" is escaped, so the text cannot close the tag early. */
export function toScript(schema: Record<string, unknown>): string {
    const json = JSON.stringify(schema, null, 2).replace(/</g, "\\u003c");
    return `<script type="application/ld+json">\n${json}\n</script>`;
}

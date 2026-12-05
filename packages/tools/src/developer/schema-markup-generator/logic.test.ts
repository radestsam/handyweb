import { describe, expect, it } from "vitest";
import { buildSchema, checkSchema, parseCrumbs, parseFaq, toScript } from "./logic";

describe("buildSchema", () => {
    it("builds an Organization and drops empty fields", () => {
        expect(
            buildSchema("Organization", {
                name: "HandyWeb",
                url: "https://handyweb.ir",
                logo: "",
                sameAs: "https://github.com/radestsam\nhttps://example.com/x",
            }),
        ).toEqual({
            "@context": "https://schema.org",
            "@type": "Organization",
            name: "HandyWeb",
            url: "https://handyweb.ir",
            sameAs: ["https://github.com/radestsam", "https://example.com/x"],
        });
    });

    it("builds an Article with a person author and a publisher", () => {
        const schema = buildSchema("Article", {
            headline: "Hello",
            authorName: "Sara",
            publisherName: "HandyWeb",
            datePublished: "2026-12-01",
        });
        expect(schema.author).toEqual({ "@type": "Person", name: "Sara" });
        expect(schema.publisher).toEqual({ "@type": "Organization", name: "HandyWeb" });
        expect(schema.dateModified).toBeUndefined();
    });

    it("builds a Product offer only when a price is given", () => {
        expect(buildSchema("Product", { name: "Mug" }).offers).toBeUndefined();
        const offers = buildSchema("Product", {
            name: "Mug",
            price: "9.5",
            currency: "USD",
            availability: "InStock",
        }).offers;
        expect(offers).toEqual({
            "@type": "Offer",
            price: "9.5",
            priceCurrency: "USD",
            availability: "https://schema.org/InStock",
        });
    });

    it("builds FAQPage and BreadcrumbList entries", () => {
        const faq = buildSchema("FAQPage", { faq: "Why?\nBecause.\nReally.\n\nHow?\nSo." });
        expect(faq.mainEntity).toEqual([
            {
                "@type": "Question",
                name: "Why?",
                acceptedAnswer: { "@type": "Answer", text: "Because. Really." },
            },
            {
                "@type": "Question",
                name: "How?",
                acceptedAnswer: { "@type": "Answer", text: "So." },
            },
        ]);
        const list = buildSchema("BreadcrumbList", {
            crumbs: "Home | https://example.com/\nTools",
        });
        expect(list.itemListElement).toEqual([
            { "@type": "ListItem", position: 1, name: "Home", item: "https://example.com/" },
            { "@type": "ListItem", position: 2, name: "Tools" },
        ]);
    });
});

describe("parsers", () => {
    it("reads FAQ blocks and breadcrumb lines", () => {
        expect(parseFaq("A?\nB\n\n\nC?")).toEqual([
            { question: "A?", answer: "B" },
            { question: "C?", answer: "" },
        ]);
        expect(parseCrumbs("A | https://x.test/ \nB")).toEqual([
            { name: "A", url: "https://x.test/" },
            { name: "B", url: "" },
        ]);
    });
});

describe("checkSchema", () => {
    it("needs the required fields", () => {
        expect(checkSchema("Article", {})).toEqual([
            { code: "missing", field: "headline" },
            { code: "missing", field: "authorName" },
            { code: "missing", field: "datePublished" },
        ]);
    });

    it("flags a bad URL, date, price, and currency", () => {
        const found = checkSchema("Product", { name: "x", image: "/a.png", price: "ten" });
        expect(found).toEqual(
            expect.arrayContaining([
                { code: "bad-url", field: "image" },
                { code: "bad-price", field: "price" },
            ]),
        );
        expect(checkSchema("Product", { name: "x", price: "5", currency: "usd" })).toContainEqual({
            code: "bad-currency",
            field: "currency",
        });
        expect(
            checkSchema("Article", {
                headline: "h",
                authorName: "a",
                datePublished: "2026-13-45",
            }),
        ).toContainEqual({ code: "bad-date", field: "datePublished" });
    });

    it("flags an FAQ item without an answer and a bad breadcrumb", () => {
        expect(checkSchema("FAQPage", { faq: "Why?" })).toEqual([
            { code: "faq-incomplete", field: "faq" },
        ]);
        expect(checkSchema("BreadcrumbList", { crumbs: "Home\nTools" })).toEqual([
            { code: "crumb-format", field: "crumbs" },
        ]);
        expect(checkSchema("BreadcrumbList", { crumbs: "Home | https://x.test/\nTools" })).toEqual(
            [],
        );
    });

    it("accepts a date with a time and a zone", () => {
        expect(
            checkSchema("Article", {
                headline: "h",
                authorName: "a",
                datePublished: "2026-12-01T10:30:00+03:30",
            }),
        ).toEqual([]);
    });
});

describe("toScript", () => {
    it("wraps the JSON and escapes a closing tag", () => {
        const text = toScript({ name: "</script><b>" });
        expect(text.startsWith('<script type="application/ld+json">')).toBe(true);
        expect(text.endsWith("</script>")).toBe(true);
        expect(text.slice(0, -9)).not.toContain("</script");
        expect(text).toContain("\\u003c/script>");
    });
});

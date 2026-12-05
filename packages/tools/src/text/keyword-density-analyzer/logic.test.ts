import { describe, expect, it } from "vitest";
import { analyzeKeywords, normalize, toTsv, tokenize, type KeywordOptions } from "./logic";

const options = (over: Partial<KeywordOptions> = {}): KeywordOptions => ({
    size: 1,
    skipStopWords: false,
    limit: 20,
    ...over,
});

describe("tokenize", () => {
    it("splits on punctuation and keeps Persian half-spaces inside a word", () => {
        expect(tokenize("می‌خواهم، کتاب-خانه! Hello, world's 12")).toEqual([
            "می‌خواهم",
            "کتاب",
            "خانه",
            "hello",
            "world's",
            "12",
        ]);
    });

    it("trims a half-space at the edge of a word", () => {
        expect(tokenize("‌کتاب‌ ها")).toEqual(["کتاب", "ها"]);
    });
});

describe("normalize", () => {
    it("maps Arabic yeh and kaf and strips diacritics and tatweel", () => {
        expect(normalize("كتاب علي")).toBe("کتاب علی");
        expect(normalize("مُحَمَّد")).toBe("محمد");
        expect(normalize("كتـــاب")).toBe("کتاب");
    });
});

describe("analyzeKeywords", () => {
    it("counts words, sorts by count and then by term, and computes the density", () => {
        const result = analyzeKeywords("b a b c b a", options());
        expect(result.words).toBe(6);
        expect(result.unique).toBe(3);
        expect(result.keywords).toEqual([
            { term: "b", count: 3, density: 50 },
            { term: "a", count: 2, density: 33.33 },
            { term: "c", count: 1, density: 16.67 },
        ]);
    });

    it("counts phrases of two and three words", () => {
        const two = analyzeKeywords("red car red car blue car", options({ size: 2 }));
        expect(two.keywords[0]).toEqual({ term: "red car", count: 2, density: 40 });
        expect(analyzeKeywords("a b c a b c", options({ size: 3 })).keywords[0]?.count).toBe(2);
    });

    it("skips stop words, and phrases that start or end with one", () => {
        const text = "the cat and the dog and the cat";
        expect(
            analyzeKeywords(text, options({ skipStopWords: true })).keywords.map((k) => k.term),
        ).toEqual(["cat", "dog"]);
        expect(analyzeKeywords(text, options({ size: 2, skipStopWords: true })).keywords).toEqual(
            [],
        );
    });

    it("works for Persian text and its stop words", () => {
        const result = analyzeKeywords(
            "ابزار در وب و ابزار آنلاین",
            options({ skipStopWords: true }),
        );
        expect(result.keywords[0]).toEqual({ term: "ابزار", count: 2, density: 50 });
    });

    it("limits the list and handles an empty text", () => {
        expect(analyzeKeywords("a b c d", options({ limit: 2 })).keywords).toHaveLength(2);
        expect(analyzeKeywords("", options())).toEqual({ words: 0, unique: 0, keywords: [] });
    });
});

describe("toTsv", () => {
    it("writes one tab-separated line for each keyword", () => {
        expect(toTsv([{ term: "a b", count: 2, density: 50 }])).toBe("a b\t2\t50%");
    });
});

import { describe, expect, it } from "vitest";
import { explainRegex } from "./explain";
import { describeToken } from "./explain-i18n";

const kinds = (pattern: string) => explainRegex(pattern).map((t) => `${t.kind}:${t.text}`);

describe("explainRegex", () => {
    it("splits a pattern into tokens", () => {
        expect(kinds("^\\d{3}-\\d{4}$")).toEqual([
            "start:^",
            "escape-class:\\d",
            "quantifier:{3}",
            "literal:-",
            "escape-class:\\d",
            "quantifier:{4}",
            "end:$",
        ]);
    });

    it("keeps a quantified character apart from the literal before it", () => {
        expect(kinds("abc+")).toEqual(["literal:ab", "literal:c", "quantifier:+"]);
    });

    it("reads groups, names, lookarounds, alternation, and backreferences", () => {
        const tokens = explainRegex("(?<year>\\d+)(a|b)(?:x)(?=y)(?<!z)\\1\\k<year>");
        expect(tokens.map((t) => t.kind)).toEqual([
            "named-group",
            "escape-class",
            "quantifier",
            "group-end",
            "group",
            "literal",
            "alternation",
            "literal",
            "group-end",
            "non-capturing",
            "literal",
            "group-end",
            "lookahead",
            "literal",
            "group-end",
            "negative-lookbehind",
            "literal",
            "group-end",
            "backreference",
            "named-backreference",
        ]);
        expect(tokens[0]).toMatchObject({ name: "year", index: 1, depth: 0 });
        expect(tokens[1]?.depth).toBe(1);
        expect(tokens[4]).toMatchObject({ index: 2 });
        expect(tokens[18]).toMatchObject({ index: 1 });
    });

    it("reads classes with ranges, escapes, and negation", () => {
        expect(explainRegex("[^a-z0-9_\\-.]")[0]).toMatchObject({
            kind: "class",
            negated: true,
            items: ["a-z", "0-9", "_", "\\-", "."],
        });
    });

    it("reads quantifier ranges and laziness", () => {
        const [, q1] = explainRegex("a{2,}?");
        expect(q1).toMatchObject({ min: 2, max: null, lazy: true });
        const [, q2] = explainRegex("a{2,5}");
        expect(q2).toMatchObject({ min: 2, max: 5, lazy: false });
        const [, q3] = explainRegex("a?");
        expect(q3).toMatchObject({ min: 0, max: 1 });
    });

    it("reads Unicode properties and code escapes", () => {
        expect(explainRegex("\\p{Script=Arabic}\\u0041\\x42\\n")).toMatchObject([
            { kind: "unicode-property", code: "Script=Arabic" },
            { kind: "literal", code: "A" },
            { kind: "literal", code: "B" },
            { kind: "control", code: "n" },
        ]);
    });
});

describe("describeToken", () => {
    it("writes a sentence in each language", () => {
        const [, q] = explainRegex("a{2,5}?");
        expect(describeToken(q!, "en")).toBe(
            "Repeat the previous item 2 to 5 times, as few times as possible.",
        );
        expect(describeToken(q!, "fa")).toContain("۲");
        const [cls] = explainRegex("[^a-z]");
        expect(describeToken(cls!, "en")).toBe("Any one character except: a-z.");
        const [grp] = explainRegex("(?<y>x)");
        expect(describeToken(grp!, "en")).toBe('Start of capture group 1, named "y".');
    });
});

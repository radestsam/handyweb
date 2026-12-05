import { describe, expect, it } from "vitest";
import { DEFAULT_LIMITS, breadcrumb, length, summary, truncate } from "./logic";

describe("truncate", () => {
    it("keeps a text that fits", () => {
        expect(truncate("Short title", 60)).toEqual({
            shown: "Short title",
            hidden: "",
            length: 11,
            cut: false,
        });
    });

    it("cuts at a word end near the limit and adds an ellipsis", () => {
        const result = truncate("one two three four five", 20);
        expect(result.shown).toBe("one two three four…");
        expect(result.hidden).toBe("five");
        expect(result.cut).toBe(true);
        expect(result.length).toBe(23);
    });

    it("cuts in the middle of a long word when no space is near", () => {
        const result = truncate("a".repeat(30), 10);
        expect(result.shown).toBe(`${"a".repeat(10)}…`);
        expect(result.hidden).toBe("a".repeat(20));
    });

    it("collapses white space and counts a surrogate pair as one character", () => {
        expect(truncate("a  \n b", 10).shown).toBe("a b");
        expect(truncate("😀😀😀😀", 3).shown).toBe("😀😀😀…");
    });

    it("cuts Persian text", () => {
        const result = truncate("ابزارهای آنلاین رایگان برای کار با متن و تصویر", 20);
        expect(result.cut).toBe(true);
        expect(result.shown.endsWith("…")).toBe(true);
    });
});

describe("breadcrumb", () => {
    it("shows the host and the path segments", () => {
        expect(breadcrumb("https://www.example.com/en/tools/")).toBe("example.com › en › tools");
        expect(breadcrumb("example.com")).toBe("example.com");
    });

    it("decodes a Persian path and rejects other schemes", () => {
        expect(breadcrumb("https://handyweb.ir/fa/%D8%A7%D8%A8%D8%B2%D8%A7%D8%B1")).toBe(
            "handyweb.ir › fa › ابزار",
        );
        expect(breadcrumb("javascript:alert(1)")).toBe("");
        expect(breadcrumb("")).toBe("");
    });
});

describe("limits and summary", () => {
    it("has a shorter description limit on mobile", () => {
        expect(DEFAULT_LIMITS.mobile.description).toBeLessThan(DEFAULT_LIMITS.desktop.description);
    });

    it("counts characters and joins the shown lines", () => {
        expect(length("  ab ")).toBe(2);
        expect(summary(truncate("T", 5), truncate("", 5))).toBe("T");
        expect(summary(truncate("T", 5), truncate("D", 5))).toBe("T\nD");
    });
});

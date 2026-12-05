import { describe, expect, it } from "vitest";
import { SIZES, contrast, fileName, fitTitle, isRtl, wrapLines } from "./logic";

// A fake measure: every letter is 10 units wide at any size.
const ten = (text: string) => Array.from(text).length * 10;

describe("wrapLines", () => {
    it("breaks by words", () => {
        expect(wrapLines("aaa bbb ccc", 70, 3, ten)).toEqual({
            lines: ["aaa bbb", "ccc"],
            truncated: false,
        });
    });

    it("breaks a word that is too wide by letters", () => {
        expect(wrapLines("abcdefgh", 30, 5, ten).lines).toEqual(["abc", "def", "gh"]);
    });

    it("ends the last line with an ellipsis when the text is too long", () => {
        const result = wrapLines("aaa bbb ccc ddd", 30, 2, ten);
        expect(result.truncated).toBe(true);
        expect(result.lines).toEqual(["aaa", "bb…"]);
    });

    it("returns no lines for an empty text", () => {
        expect(wrapLines("   ", 100, 2, ten)).toEqual({ lines: [], truncated: false });
    });
});

describe("fitTitle", () => {
    it("uses the largest size at which the text fits", () => {
        // 10 units per letter at size 40 and 20 at size 80: a width of 8 letters at 80 needs 160.
        const measure = (text: string, size: number) => Array.from(text).length * (size / 4);
        expect(fitTitle("12345678", 160, 1, measure, 80, 40).size).toBe(80);
        expect(fitTitle("1234567890", 160, 1, measure, 80, 40).size).toBe(64);
    });

    it("also applies a second rule, such as a height limit", () => {
        const measure = (text: string, size: number) => Array.from(text).length * (size / 4);
        // The text fits in one line at 80, but the height rule needs a size of 56 or less.
        const result = fitTitle("12345678", 160, 1, measure, 80, 40, (size) => size <= 56);
        expect(result.size).toBe(56);
    });

    it("falls back to the smallest size and truncates", () => {
        const wide = (text: string) => Array.from(text).length * 100;
        const result = fitTitle("a ".repeat(50), 300, 2, wide);
        expect(result.size).toBe(40);
        expect(result.wrapped.truncated).toBe(true);
    });
});

describe("isRtl", () => {
    it("reads the first letter", () => {
        expect(isRtl("سلام دنیا")).toBe(true);
        expect(isRtl("Hello سلام")).toBe(false);
        expect(isRtl("۱۲۳ سلام")).toBe(true);
        expect(isRtl("123")).toBe(false);
    });
});

describe("contrast", () => {
    it("computes the WCAG ratio", () => {
        expect(contrast("#000000", "#ffffff")).toBe(21);
        expect(contrast("#ffffff", "#ffffff")).toBe(1);
        expect(contrast("#777777", "#ffffff")).toBeCloseTo(4.48, 1);
        expect(contrast("red", "#fff")).toBe(0);
    });
});

describe("fileName and sizes", () => {
    it("makes a safe file name", () => {
        expect(fileName("Hello, World!")).toBe("og-hello-world.png");
        expect(fileName("ابزار وب")).toBe("og-ابزار-وب.png");
        expect(fileName("  ")).toBe("og-image.png");
    });

    it("lists the three sizes", () => {
        expect(SIZES.map((size) => `${size.width}x${size.height}`)).toEqual([
            "1200x630",
            "1200x675",
            "1200x1200",
        ]);
    });
});

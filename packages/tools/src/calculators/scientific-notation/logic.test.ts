import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { convert } from "./logic";

describe("convert", () => {
    it("converts a large decimal number", () => {
        expect(convert("123400")).toEqual({
            scientific: "1.234 × 10⁵",
            e: "1.234e+5",
            engineering: "123.4 × 10³",
            decimal: "123400",
            exponent: 5,
            significant: 4,
        });
    });

    it("converts a small decimal number", () => {
        const result = convert("0.00056");
        expect(result?.scientific).toBe("5.6 × 10⁻⁴");
        expect(result?.e).toBe("5.6e-4");
        expect(result?.engineering).toBe("560 × 10⁻⁶");
        expect(result?.decimal).toBe("0.00056");
    });

    it("reads E notation and scientific notation", () => {
        expect(convert("6.022e23")?.decimal).toBe("602200000000000000000000");
        expect(convert("1.6 × 10^-19")?.e).toBe("1.6e-19");
        expect(convert("3×10⁸")?.decimal).toBe("300000000");
        expect(convert("-2.5E+3")?.decimal).toBe("-2500");
    });

    it("reads Persian digits and the Persian decimal mark", () => {
        expect(convert("۱۲٫۵")?.scientific).toBe("1.25 × 10¹");
        expect(convert("1,234,000")?.e).toBe("1.234e+6");
    });

    it("keeps every digit of a long number", () => {
        expect(convert("12345678901234567890.123")?.e).toBe("1.2345678901234567890123e+19");
    });

    it("handles zero", () => {
        expect(convert("0.000")).toMatchObject({ scientific: "0 × 10⁰", e: "0e+0", decimal: "0" });
    });

    it("rounds to significant figures and pads with zeros", () => {
        expect(convert("123456", 3)?.scientific).toBe("1.23 × 10⁵");
        expect(convert("0.0009996", 3)?.scientific).toBe("1.00 × 10⁻³");
        expect(convert("0.0009996", 3)?.decimal).toBe("0.00100");
        expect(convert("2", 3)?.e).toBe("2.00e+0");
        expect(convert("999", 2)?.decimal).toBe("1000");
    });

    it("leaves out the decimal form for a huge exponent", () => {
        expect(convert("1e5000")?.decimal).toBeNull();
        expect(convert("1e5000")?.e).toBe("1e+5000");
    });

    it("refuses text that is not a number", () => {
        expect(convert("")).toBeNull();
        expect(() => convert("12abc")).toThrow(ToolFailure);
        expect(() => convert("1.2.3")).toThrow(ToolFailure);
        expect(() => convert("e5")).toThrow(ToolFailure);
    });
});

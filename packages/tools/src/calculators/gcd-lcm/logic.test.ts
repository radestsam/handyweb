import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { gcd, gcdLcm, lcm, parseNumbers } from "./logic";

describe("gcd and lcm", () => {
    it("finds the GCD and LCM of two numbers", () => {
        expect(gcd(12n, 18n)).toBe(6n);
        expect(lcm(12n, 18n)).toBe(36n);
        expect(gcd(17n, 5n)).toBe(1n);
    });

    it("handles zero", () => {
        expect(gcd(0n, 7n)).toBe(7n);
        expect(gcd(0n, 0n)).toBe(0n);
        expect(lcm(0n, 7n)).toBe(0n);
    });
});

describe("gcdLcm", () => {
    it("works on a list", () => {
        const result = gcdLcm("12, 18, 30");
        expect(result?.gcd).toBe(6n);
        expect(result?.lcm).toBe(180n);
    });

    it("reads Persian digits, Persian commas, and line breaks", () => {
        const result = gcdLcm("۸،۱۲\n۲۰");
        expect(result?.gcd).toBe(4n);
        expect(result?.lcm).toBe(120n);
    });

    it("ignores the sign", () => {
        expect(gcdLcm("-4 6")?.lcm).toBe(12n);
    });

    it("keeps large numbers exact", () => {
        const big = "123456789012345678901234567890";
        expect(gcdLcm(`${big} ${big}0`)?.gcd).toBe(BigInt(big));
    });

    it("needs two numbers", () => {
        expect(gcdLcm("")).toBeNull();
        expect(gcdLcm("42")).toBeNull();
    });

    it("refuses text that is not a whole number", () => {
        expect(() => parseNumbers("4 2.5")).toThrow(ToolFailure);
        expect(() => parseNumbers("4 abc")).toThrow(ToolFailure);
    });

    it("refuses too many numbers or digits", () => {
        expect(() => parseNumbers(Array(101).fill("2").join(" "))).toThrow(ToolFailure);
        expect(() => parseNumbers("1".repeat(1001))).toThrow(ToolFailure);
    });
});

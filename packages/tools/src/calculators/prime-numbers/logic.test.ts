import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { checkPrime, factorize, isPrime, primesInRange } from "./logic";

describe("isPrime", () => {
    it("knows small numbers", () => {
        const primes = [2, 3, 5, 7, 11, 13, 97];
        for (const p of primes) expect(isPrime(BigInt(p))).toBe(true);
        for (const n of [0, 1, 4, 9, 15, 91, 100]) expect(isPrime(BigInt(n))).toBe(false);
    });

    it("knows large primes and pseudoprimes", () => {
        expect(isPrime(2147483647n)).toBe(true);
        expect(isPrime(1000000000000000003n)).toBe(true);
        // Carmichael numbers and a strong pseudoprime to base 2.
        expect(isPrime(561n)).toBe(false);
        expect(isPrime(3215031751n)).toBe(false);
        expect(isPrime(3825123056546413051n)).toBe(false);
    });
});

describe("factorize", () => {
    it("returns the prime factors with repeats", () => {
        expect(factorize(360n)).toEqual([2n, 2n, 2n, 3n, 3n, 5n]);
        expect(factorize(97n)).toEqual([97n]);
        expect(factorize(999999000001n)).toEqual([999999000001n]);
        expect(factorize(600851475143n)).toEqual([71n, 839n, 1471n, 6857n]);
    });
});

describe("checkPrime", () => {
    it("checks a number and finds its neighbors", () => {
        const result = checkPrime("۱۰۰");
        expect(result?.prime).toBe(false);
        expect(result?.factors).toEqual([2n, 2n, 5n, 5n]);
        expect(result?.previous).toBe(97n);
        expect(result?.next).toBe(101n);
    });

    it("has no previous prime below 3 and no factors below 2", () => {
        expect(checkPrime("2")?.previous).toBeNull();
        expect(checkPrime("1")?.factors).toBeNull();
        expect(checkPrime("0")?.next).toBe(2n);
    });

    it("reads digit group separators", () => {
        expect(checkPrime("1,000,003")?.prime).toBe(true);
    });

    it("refuses bad and too large input", () => {
        expect(checkPrime(" ")).toBeNull();
        expect(() => checkPrime("-7")).toThrow(ToolFailure);
        expect(() => checkPrime("1.5")).toThrow(ToolFailure);
        expect(() => checkPrime("1" + "0".repeat(24))).toThrow(ToolFailure);
    });
});

describe("primesInRange", () => {
    it("lists the primes of a range", () => {
        expect(primesInRange("10", "30")).toEqual({ count: 6, primes: [11, 13, 17, 19, 23, 29] });
        expect(primesInRange("0", "2")).toEqual({ count: 1, primes: [2] });
        expect(primesInRange("24", "28")).toEqual({ count: 0, primes: [] });
    });

    it("counts all primes and lists only the first 10,000", () => {
        const result = primesInRange("1", "1000000");
        expect(result?.count).toBe(78498);
        expect(result?.primes).toHaveLength(10000);
    });

    it("refuses a wrong order or a too large end", () => {
        expect(primesInRange("", "5")).toBeNull();
        expect(() => primesInRange("9", "3")).toThrow(ToolFailure);
        expect(() => primesInRange("1", "10000001")).toThrow(ToolFailure);
    });
});

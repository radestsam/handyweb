import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Prime numbers: a check for one number, and a list of the primes in a range.
 * The check uses Miller-Rabin with fixed bases, which gives an exact answer
 * for every number below 3.3 × 10^24. The list uses a sieve.
 */

export type PrimeMode = "check" | "range";
export const PRIME_MODES: readonly PrimeMode[] = ["check", "range"];

/** The check accepts numbers below this value (24 digits). */
export const CHECK_LIMIT = 10n ** 24n;
/** The factors are shown up to this value, so trial division stays fast. */
export const FACTOR_LIMIT = 10n ** 12n;
/** The largest end of a range. */
export const RANGE_LIMIT = 10_000_000;
/** The most primes that the list shows. The count includes all of them. */
export const LIST_LIMIT = 10_000;

const BASES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n, 41n];

function toLatinDigits(text: string): string {
    return text
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/[\s,،٬_]/g, "");
}

function badNumber(): ToolFailure {
    return new ToolFailure(
        "invalid-input",
        { fa: "یک عدد صحیح نامنفی بنویسید.", en: "Type a whole number that is not negative." },
        "number",
    );
}

/** Reads a whole number that is not negative. Digit group separators are allowed. */
export function parseWhole(text: string): bigint {
    const latin = toLatinDigits(text);
    if (!/^\d+$/.test(latin)) throw badNumber();
    return BigInt(latin);
}

function powMod(base: bigint, exponent: bigint, modulus: bigint): bigint {
    let result = 1n;
    let b = base % modulus;
    let e = exponent;
    while (e > 0n) {
        if (e & 1n) result = (result * b) % modulus;
        b = (b * b) % modulus;
        e >>= 1n;
    }
    return result;
}

export function isPrime(n: bigint): boolean {
    if (n < 2n) return false;
    for (const p of BASES) {
        if (n === p) return true;
        if (n % p === 0n) return false;
    }
    let d = n - 1n;
    let r = 0;
    while ((d & 1n) === 0n) {
        d >>= 1n;
        r += 1;
    }
    for (const a of BASES) {
        let x = powMod(a, d, n);
        if (x === 1n || x === n - 1n) continue;
        let composite = true;
        for (let i = 1; i < r; i += 1) {
            x = (x * x) % n;
            if (x === n - 1n) {
                composite = false;
                break;
            }
        }
        if (composite) return false;
    }
    return true;
}

/** The prime factors of n in order, with repeats. n must be 2 or more. */
export function factorize(n: bigint): bigint[] {
    const factors: bigint[] = [];
    let rest = n;
    for (const p of [2n, 3n]) {
        while (rest % p === 0n) {
            factors.push(p);
            rest /= p;
        }
    }
    // Numbers below 10^12 fit in a double, so the loop uses plain numbers.
    let left = Number(rest);
    for (let p = 5; p * p <= left; p += 6) {
        for (const q of [p, p + 2]) {
            while (left % q === 0) {
                factors.push(BigInt(q));
                left /= q;
            }
        }
    }
    if (left > 1) factors.push(BigInt(left));
    return factors;
}

export interface PrimeCheck {
    value: bigint;
    prime: boolean;
    /** Null when the number is above FACTOR_LIMIT or below 2. */
    factors: bigint[] | null;
    /** The largest prime below the number, or null below 3. */
    previous: bigint | null;
    next: bigint;
}

export function checkPrime(text: string): PrimeCheck | null {
    if (text.trim() === "") return null;
    const value = parseWhole(text);
    if (value >= CHECK_LIMIT) {
        throw new ToolFailure(
            "too-large",
            {
                fa: "عدد باید کمتر از ۱۰ به توان ۲۴ باشد.",
                en: "The number must be less than 10 to the power of 24.",
            },
            "check-limit",
        );
    }
    const prime = isPrime(value);
    let previous: bigint | null = null;
    for (let n = value - 1n; n >= 2n; n -= 1n) {
        if (isPrime(n)) {
            previous = n;
            break;
        }
    }
    let next = value + 1n;
    while (!isPrime(next)) next += 1n;
    return {
        value,
        prime,
        factors: value >= 2n && value <= FACTOR_LIMIT ? factorize(value) : null,
        previous,
        next,
    };
}

export interface PrimeRange {
    count: number;
    /** The first LIST_LIMIT primes of the range. */
    primes: number[];
}

/** The primes from `from` to `to`, both included. */
export function primesInRange(fromText: string, toText: string): PrimeRange | null {
    if (fromText.trim() === "" || toText.trim() === "") return null;
    const from = parseWhole(fromText);
    const to = parseWhole(toText);
    if (to > BigInt(RANGE_LIMIT)) {
        throw new ToolFailure(
            "too-large",
            {
                fa: `پایان بازه حداکثر ${RANGE_LIMIT.toLocaleString("fa-IR")} است.`,
                en: `The end of the range is at most ${RANGE_LIMIT.toLocaleString("en")}.`,
            },
            "range-limit",
        );
    }
    if (from > to) {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "آغاز بازه باید کوچک‌تر از پایان آن یا برابر با آن باشد.",
                en: "The start of the range must not be larger than the end.",
            },
            "range-order",
        );
    }
    const end = Number(to);
    const composite = new Uint8Array(end + 1);
    const primes: number[] = [];
    let count = 0;
    for (let n = 2; n <= end; n += 1) {
        if (composite[n]) continue;
        if (n * n <= end) for (let m = n * n; m <= end; m += n) composite[m] = 1;
        if (n >= Number(from)) {
            count += 1;
            if (primes.length < LIST_LIMIT) primes.push(n);
        }
    }
    return { count, primes };
}

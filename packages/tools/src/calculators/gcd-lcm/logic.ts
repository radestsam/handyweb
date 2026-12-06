import { ToolFailure } from "@handyweb/core/runtime";

/*
 * The greatest common divisor (GCD) and the least common multiple (LCM) of a
 * list of whole numbers. BigInt keeps large numbers exact.
 */

export const MAX_NUMBERS = 100;
export const MAX_DIGITS = 1000;

/** Changes Persian and Arabic-Indic digits to Latin digits. */
export function toLatinDigits(text: string): string {
    return text
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
}

/**
 * Reads whole numbers that are separated by spaces, commas, Persian commas,
 * semicolons, or line breaks. A minus sign is allowed; the sign does not
 * change the GCD or the LCM.
 */
export function parseNumbers(text: string): bigint[] {
    const parts = toLatinDigits(text)
        .split(/[\s,،;؛]+/)
        .filter((part) => part !== "");
    if (parts.length > MAX_NUMBERS) {
        throw new ToolFailure(
            "too-large",
            {
                fa: `بیشتر از ${MAX_NUMBERS.toLocaleString("fa-IR")} عدد پذیرفته نمی‌شود.`,
                en: `Enter no more than ${MAX_NUMBERS} numbers.`,
            },
            "count",
        );
    }
    return parts.map((part) => {
        if (!/^[-+]?\d+$/.test(part)) {
            throw new ToolFailure(
                "invalid-input",
                {
                    fa: `«${part}» عدد صحیح نیست.`,
                    en: `"${part}" is not a whole number.`,
                },
                "number",
            );
        }
        if (part.replace(/^[-+]/, "").length > MAX_DIGITS) {
            throw new ToolFailure(
                "too-large",
                {
                    fa: `هر عدد حداکثر ${MAX_DIGITS.toLocaleString("fa-IR")} رقم دارد.`,
                    en: `Each number has at most ${MAX_DIGITS} digits.`,
                },
                "digits",
            );
        }
        const value = BigInt(part);
        return value < 0n ? -value : value;
    });
}

export function gcd(a: bigint, b: bigint): bigint {
    let x = a < 0n ? -a : a;
    let y = b < 0n ? -b : b;
    while (y !== 0n) [x, y] = [y, x % y];
    return x;
}

/** The LCM of two numbers. It is 0 when one of them is 0. */
export function lcm(a: bigint, b: bigint): bigint {
    if (a === 0n || b === 0n) return 0n;
    const product = (a / gcd(a, b)) * b;
    return product < 0n ? -product : product;
}

export interface GcdLcmResult {
    numbers: bigint[];
    gcd: bigint;
    lcm: bigint;
}

/** Returns null when the text has fewer than two numbers. */
export function gcdLcm(text: string): GcdLcmResult | null {
    const numbers = parseNumbers(text);
    if (numbers.length < 2) return null;
    return {
        numbers,
        gcd: numbers.reduce((acc, n) => gcd(acc, n)),
        lcm: numbers.reduce((acc, n) => lcm(acc, n)),
    };
}

import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Converts a number between decimal form, scientific notation, E notation,
 * and engineering notation. The work is done on the digit string, not on a
 * floating-point number, so no digit is lost or changed.
 */

/** The largest exponent, up or down, that the decimal form shows. */
export const MAX_DECIMAL_EXPONENT = 1000;
export const MAX_INPUT_LENGTH = 1000;

/** A decimal number: sign × digits × 10^exponent, where digits has no leading zeros. */
interface Decimal {
    negative: boolean;
    digits: string;
    exponent: number;
}

export interface Notations {
    /** For example "1.234 × 10⁵". */
    scientific: string;
    /** For example "1.234e+5". */
    e: string;
    /** The exponent is a multiple of 3, for example "123.4 × 10³". */
    engineering: string;
    /** The full decimal form, or null when the exponent is too large. */
    decimal: string | null;
    /** The power of ten of the scientific form. */
    exponent: number;
    /** The number of significant figures. */
    significant: number;
}

const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";

function toSuperscript(n: number): string {
    return String(n)
        .replace("-", "⁻")
        .replace(/\d/g, (d) => SUPERSCRIPT[Number(d)] as string);
}

function badNumber(): ToolFailure {
    return new ToolFailure(
        "invalid-input",
        {
            fa: "این عدد خوانده نشد. نمونه‌ها: 123400، 0.00056، 1.234e5، 1.234 × 10^5",
            en: "This number could not be read. Examples: 123400, 0.00056, 1.234e5, 1.234 × 10^5",
        },
        "number",
    );
}

/** Reads a decimal number, or a number in scientific or E notation. */
export function parseNumber(text: string): Decimal {
    if (text.length > MAX_INPUT_LENGTH) {
        throw new ToolFailure(
            "too-large",
            {
                fa: `ورودی حداکثر ${MAX_INPUT_LENGTH.toLocaleString("fa-IR")} نویسه است.`,
                en: `The input has at most ${MAX_INPUT_LENGTH} characters.`,
            },
            "length",
        );
    }
    const normal = text
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(
            /[⁻⁺⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,
            (sup) =>
                "^" +
                sup.replace(/./g, (c) =>
                    c === "⁻" ? "-" : c === "⁺" ? "+" : String(SUPERSCRIPT.indexOf(c)),
                ),
        )
        .replace(/[٫]/g, ".")
        .replace(/[−–]/g, "-")
        .replace(/[\s,٬_]/g, "")
        .toLowerCase();
    const match = /^([+-]?)(\d+\.?\d*|\.\d+)(?:e([+-]?\d+)|[x×*·]10(?:\^|\*\*)([+-]?\d+))?$/.exec(
        normal,
    );
    if (!match) throw badNumber();
    const [, sign, mantissa = "", e1, e2] = match;
    const [whole = "", fraction = ""] = mantissa.split(".");
    let digits = (whole + fraction).replace(/^0+/, "");
    let exponent = Number(e1 ?? e2 ?? "0") - fraction.length;
    if (!Number.isSafeInteger(exponent)) throw badNumber();
    const trailing = /0+$/.exec(digits)?.[0].length ?? 0;
    digits = digits.slice(0, digits.length - trailing);
    exponent += trailing;
    if (digits === "") return { negative: false, digits: "0", exponent: 0 };
    return { negative: sign === "-", digits, exponent };
}

/** Rounds to `figures` significant figures, half away from zero. */
function round(value: Decimal, figures: number): Decimal {
    if (value.digits === "0" || value.digits.length <= figures) return value;
    const cut = value.digits.length - figures;
    let kept = value.digits.slice(0, figures);
    if (Number(value.digits[figures]) >= 5) {
        kept = (BigInt(kept) + 1n).toString();
    }
    let exponent = value.exponent + cut;
    const trailing = /0+$/.exec(kept)?.[0].length ?? 0;
    kept = kept.slice(0, kept.length - trailing);
    exponent += trailing;
    return { ...value, digits: kept, exponent };
}

/** The digits with a decimal point after `before` digits, padded with zeros. */
function place(digits: string, before: number, minFraction = 0): string {
    let whole: string;
    let fraction: string;
    if (before <= 0) {
        whole = "0";
        fraction = "0".repeat(-before) + digits;
    } else if (before >= digits.length) {
        whole = digits + "0".repeat(before - digits.length);
        fraction = "";
    } else {
        whole = digits.slice(0, before);
        fraction = digits.slice(before);
    }
    fraction = fraction.padEnd(minFraction, "0");
    return fraction ? `${whole}.${fraction}` : whole;
}

/**
 * Converts the text to every notation. `figures` rounds the result to that
 * many significant figures; null keeps all digits and pads nothing.
 */
export function convert(text: string, figures: number | null = null): Notations | null {
    if (text.trim() === "") return null;
    const parsed = parseNumber(text);
    const value = figures ? round(parsed, figures) : parsed;
    const zero = value.digits === "0";
    const sign = value.negative ? "-" : "";
    // The shown digits: padded with zeros to the asked significant figures.
    const shown = figures && !zero ? value.digits.padEnd(figures, "0") : value.digits;
    const exponent = zero ? 0 : value.exponent + value.digits.length - 1;
    const mantissa = sign + place(shown, 1);
    const engExponent = Math.floor(exponent / 3) * 3;
    const engineering = sign + place(shown, exponent - engExponent + 1);
    const decimal =
        Math.abs(exponent) > MAX_DECIMAL_EXPONENT
            ? null
            : sign +
              place(shown, exponent + 1, figures ? Math.max(0, shown.length - exponent - 1) : 0);
    return {
        scientific: `${mantissa} × 10${toSuperscript(exponent)}`,
        e: `${mantissa}e${exponent < 0 ? "-" : "+"}${Math.abs(exponent)}`,
        engineering: `${engineering} × 10${toSuperscript(engExponent)}`,
        decimal,
        exponent,
        significant: zero ? 1 : shown.length,
    };
}

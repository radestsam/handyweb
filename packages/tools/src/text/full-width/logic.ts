/*
 * Full-width and half-width forms of Latin letters, digits, and ASCII
 * punctuation. The full-width forms U+FF01 to U+FF5E are the ASCII
 * characters U+0021 to U+007E moved by 0xFEE0. The ideographic space U+3000
 * is the full-width space.
 */

export type WidthMode = "half" | "full";
export const WIDTH_MODES: readonly WidthMode[] = ["half", "full"];

const OFFSET = 0xfee0;

/** Full-width letters, digits, punctuation, and spaces to their ASCII forms. */
export function toHalfWidth(text: string): string {
    return text.replace(/[！-～　]/g, (char) =>
        char === "　" ? " " : String.fromCharCode(char.charCodeAt(0) - OFFSET),
    );
}

/** ASCII letters, digits, punctuation, and spaces to their full-width forms. */
export function toFullWidth(text: string): string {
    return text.replace(/[!-~ ]/g, (char) =>
        char === " " ? "　" : String.fromCharCode(char.charCodeAt(0) + OFFSET),
    );
}

export interface WidthResult {
    text: string;
    /** The number of characters that changed. */
    changed: number;
}

export function convertWidth(text: string, mode: WidthMode): WidthResult {
    const out = mode === "half" ? toHalfWidth(text) : toFullWidth(text);
    let changed = 0;
    for (let i = 0; i < text.length; i += 1) if (text[i] !== out[i]) changed += 1;
    return { text: out, changed };
}

/*
 * Layout helpers for the Open Graph image. The text is drawn on a canvas by
 * the browser, so Persian letters join and shape correctly. These helpers only
 * decide where lines break and which font size fits. They do not draw.
 */

export interface Size {
    id: "og" | "twitter" | "square";
    width: number;
    height: number;
}

export const SIZES: readonly Size[] = [
    { id: "og", width: 1200, height: 630 },
    { id: "twitter", width: 1200, height: 675 },
    { id: "square", width: 1200, height: 1200 },
];

export type Measure = (text: string, size: number) => number;

export interface Wrapped {
    lines: string[];
    /** The text did not fit in the allowed lines, so the last line ends with an ellipsis. */
    truncated: boolean;
}

/** Whether the first letter with a direction runs right to left (Persian, Arabic, Hebrew). */
export function isRtl(text: string): boolean {
    const match = text.match(/[\p{L}]/u);
    return match !== null && /[֐-ࣿיִ-﷿ﹰ-﻿]/.test(match[0]);
}

/** Breaks a text into lines of at most `maxWidth`, by words. A word that is too wide breaks by letters. */
export function wrapLines(
    text: string,
    maxWidth: number,
    maxLines: number,
    measureText: (text: string) => number,
): Wrapped {
    const words = text.split(/\s+/).filter((word) => word !== "");
    const lines: string[] = [];
    let line = "";
    const push = (value: string) => lines.push(value);
    for (const word of words) {
        const attempt = line === "" ? word : `${line} ${word}`;
        if (measureText(attempt) <= maxWidth) {
            line = attempt;
            continue;
        }
        if (line !== "") push(line);
        line = "";
        let rest = word;
        while (measureText(rest) > maxWidth && Array.from(rest).length > 1) {
            const letters = Array.from(rest);
            let cut = letters.length - 1;
            while (cut > 1 && measureText(letters.slice(0, cut).join("")) > maxWidth) cut -= 1;
            push(letters.slice(0, cut).join(""));
            rest = letters.slice(cut).join("");
        }
        line = rest;
    }
    if (line !== "") push(line);
    if (lines.length <= maxLines) return { lines, truncated: false };

    const kept = lines.slice(0, maxLines);
    let last = Array.from(kept[maxLines - 1] ?? "");
    while (last.length > 1 && measureText(`${last.join("")}…`) > maxWidth) last = last.slice(0, -1);
    kept[maxLines - 1] = `${last.join("")}…`;
    return { lines: kept, truncated: true };
}

/**
 * The largest font size, from `max` down to `min` in steps of 4, at which the
 * text fits in the allowed lines. `fits` can add a second rule, such as a
 * height limit, from the size and the number of lines.
 */
export function fitTitle(
    text: string,
    maxWidth: number,
    maxLines: number,
    measure: Measure,
    max = 88,
    min = 40,
    fits: (size: number, lines: number) => boolean = () => true,
): { size: number; wrapped: Wrapped } {
    let wrapped: Wrapped = { lines: [], truncated: false };
    for (let size = max; size >= min; size -= 4) {
        wrapped = wrapLines(text, maxWidth, maxLines, (value) => measure(value, size));
        if (!wrapped.truncated && fits(size, wrapped.lines.length)) return { size, wrapped };
    }
    return { size: min, wrapped };
}

function channel(value: number): number {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
}

/** The contrast ratio of two #rrggbb colors, from 1 to 21. Returns 0 when a color is not valid. */
export function contrast(a: string, b: string): number {
    const luminance = (hex: string): number | null => {
        const m = /^#([0-9a-f]{6})$/i.exec(hex.trim());
        if (!m) return null;
        const n = Number.parseInt(m[1] as string, 16);
        return (
            0.2126 * channel((n >> 16) & 255) +
            0.7152 * channel((n >> 8) & 255) +
            0.0722 * channel(n & 255)
        );
    };
    const x = luminance(a);
    const y = luminance(b);
    if (x === null || y === null) return 0;
    const [hi, lo] = x > y ? [x, y] : [y, x];
    return Math.round(((hi + 0.05) / (lo + 0.05)) * 100) / 100;
}

/** A file name from the title, such as og-hello-world.png. */
export function fileName(title: string): string {
    const slug = title
        .trim()
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40);
    return `og-${slug || "image"}.png`;
}

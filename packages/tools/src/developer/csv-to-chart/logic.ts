import { ToolFailure } from "@handyweb/core/runtime";
import { detectDelimiter, parseCsv } from "../json-csv/logic";

/*
 * Reads CSV into chart data: the first column holds the labels, and each
 * number column is one series. The scale math is here; the canvas drawing is
 * in the UI.
 */

export type ChartKind = "bar" | "line" | "pie";

export interface ChartData {
    labels: string[];
    series: Array<{ name: string; values: number[] }>;
}

export const MAX_POINTS = 500;

function number(text: string): number | null {
    // Persian and Arabic digits, the Persian decimal sign, and thousands separators are read too.
    const latin = text
        .trim()
        .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
        .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
        .replace(/٫/g, ".")
        .replace(/[,٬\s]/g, "")
        .replace(/%$/, "");
    if (latin === "" || !/^[-+]?(\d+(\.\d*)?|\.\d+)(e[-+]?\d+)?$/i.test(latin)) return null;
    return Number(latin);
}

export function readChartData(text: string): ChartData {
    const rows = parseCsv(text, detectDelimiter(text)).filter((row) =>
        row.some((cell) => cell.trim() !== ""),
    );
    const [header, ...body] = rows;
    if (!header || body.length === 0 || header.length < 2) {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "دست‌کم یک سطر سرستون، یک سطر داده و دو ستون لازم است.",
                en: "A header row, at least one data row, and two columns are needed.",
            },
            "shape",
        );
    }
    const data = body.slice(0, MAX_POINTS);
    const series = header
        .slice(1)
        .map((name, index) => ({
            name: name.trim() || `Series ${index + 1}`,
            values: data.map((row) => number(row[index + 1] ?? "")),
        }))
        .filter((item) => item.values.some((value) => value !== null))
        .map((item) => ({ name: item.name, values: item.values.map((value) => value ?? 0) }));
    if (series.length === 0) {
        throw new ToolFailure(
            "invalid-input",
            { fa: "هیچ ستون عددی یافت نشد.", en: "No number column was found." },
            "no numbers",
        );
    }
    return { labels: data.map((row) => (row[0] ?? "").trim()), series };
}

/** A "nice" axis from min to max with about `count` steps: 0, 20, 40 … */
export function niceScale(
    min: number,
    max: number,
    count = 5,
): { min: number; max: number; step: number } {
    const low = Math.min(0, min);
    const high = max === low ? low + 1 : Math.max(0, max);
    const raw = (high - low) / count;
    const power = 10 ** Math.floor(Math.log10(raw));
    const step = [1, 2, 2.5, 5, 10].map((m) => m * power).find((s) => s >= raw) as number;
    return { min: Math.floor(low / step) * step, max: Math.ceil(high / step) * step, step };
}

export function formatNumber(value: number, locale: "fa" | "en"): string {
    return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en", {
        maximumFractionDigits: 2,
    }).format(value);
}

/** Colors that keep a 3:1 contrast with white and with the dark page. */
export const PALETTE = [
    "#2563eb",
    "#d97706",
    "#059669",
    "#dc2626",
    "#7c3aed",
    "#0891b2",
    "#c026d3",
    "#65a30d",
];

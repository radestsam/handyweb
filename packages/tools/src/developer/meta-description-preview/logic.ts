/*
 * Shows how a title and a description look when they are cut at a length
 * limit. Search engines cut by the pixel width of the text, not by a number of
 * characters, and they sometimes write their own snippet. The limits here are
 * common guidance, so the preview is an estimate and not what a search engine
 * will show.
 */

export type Device = "desktop" | "mobile";

export interface Limits {
    title: number;
    description: number;
}

export const DEFAULT_LIMITS: Record<Device, Limits> = {
    desktop: { title: 60, description: 160 },
    mobile: { title: 60, description: 120 },
};

export interface Cut {
    /** The text that is shown, with an ellipsis when it was cut. */
    shown: string;
    /** The text that is cut off. */
    hidden: string;
    /** The length of the full text in characters. */
    length: number;
    cut: boolean;
}

/** Length in characters, where a surrogate pair counts as one. */
export function length(text: string): number {
    return Array.from(text.trim()).length;
}

/** Cuts a text at a number of characters, at a word end when one is near. */
export function truncate(input: string, max: number): Cut {
    const text = input.replace(/\s+/g, " ").trim();
    const letters = Array.from(text);
    if (letters.length <= max)
        return { shown: text, hidden: "", length: letters.length, cut: false };
    let end = max;
    // Go back to the last space when it is in the last fifth of the allowed text.
    for (let i = max; i > Math.floor(max * 0.8); i -= 1) {
        if (letters[i] === " ") {
            end = i;
            break;
        }
    }
    return {
        shown: `${letters.slice(0, end).join("").trimEnd()}…`,
        hidden: letters.slice(end).join("").trimStart(),
        length: letters.length,
        cut: true,
    };
}

/** The address line of a result: the host, then each path segment after a ›. */
export function breadcrumb(address: string): string {
    const trimmed = address.trim();
    if (trimmed === "") return "";
    try {
        const url = new URL(
            /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
        );
        if (url.protocol !== "http:" && url.protocol !== "https:") return "";
        const segments = url.pathname
            .split("/")
            .filter((segment) => segment !== "")
            .map((segment) => {
                try {
                    return decodeURIComponent(segment);
                } catch {
                    return segment;
                }
            });
        return [url.hostname.replace(/^www\./, ""), ...segments].join(" › ");
    } catch {
        return "";
    }
}

/** The title and the description as they are shown, in plain text. */
export function summary(title: Cut, description: Cut): string {
    return [title.shown, description.shown].filter((line) => line !== "").join("\n");
}

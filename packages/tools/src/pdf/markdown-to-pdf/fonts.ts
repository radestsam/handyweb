/*
 * The fonts of the Markdown to PDF tool. Every font is self-hosted: the files
 * come from pinned `@fontsource` packages and load from this site, never from
 * a font service. This file holds only data. `font-loaders.ts` holds the code
 * that loads the font files, so a unit test can read this list without a
 * bundler.
 */

export type FontRole = "body" | "heading" | "code";
export type Script = "latin" | "arabic";

export interface FontEntry {
    id: string;
    /** The family name that the font package declares. */
    family: string;
    /** The name that the picker shows. */
    label: string;
    /** The scripts that the font draws itself. Other letters use the fallback fonts. */
    scripts: readonly Script[];
    roles: readonly FontRole[];
    /** The lightest and the heaviest weight of the font. */
    weights: readonly [number, number];
    mono: boolean;
    serif: boolean;
}

export const FONTS: readonly FontEntry[] = [
    {
        id: "vazirmatn",
        family: "Vazirmatn Variable",
        label: "Vazirmatn",
        scripts: ["arabic", "latin"],
        roles: ["body", "heading"],
        weights: [100, 900],
        mono: false,
        serif: false,
    },
    {
        id: "estedad",
        family: "Estedad Variable",
        label: "Estedad",
        scripts: ["arabic", "latin"],
        roles: ["body", "heading"],
        weights: [100, 900],
        mono: false,
        serif: false,
    },
    {
        id: "noto-naskh-arabic",
        family: "Noto Naskh Arabic Variable",
        label: "Noto Naskh Arabic",
        scripts: ["arabic", "latin"],
        roles: ["body", "heading"],
        weights: [400, 700],
        mono: false,
        serif: true,
    },
    {
        id: "lalezar",
        family: "Lalezar",
        label: "Lalezar",
        scripts: ["arabic", "latin"],
        roles: ["heading"],
        weights: [400, 400],
        mono: false,
        serif: false,
    },
    {
        id: "inter",
        family: "Inter Variable",
        label: "Inter",
        scripts: ["latin"],
        roles: ["body", "heading"],
        weights: [100, 900],
        mono: false,
        serif: false,
    },
    {
        id: "noto-sans",
        family: "Noto Sans Variable",
        label: "Noto Sans",
        scripts: ["latin"],
        roles: ["body", "heading"],
        weights: [100, 900],
        mono: false,
        serif: false,
    },
    {
        id: "merriweather",
        family: "Merriweather Variable",
        label: "Merriweather",
        scripts: ["latin"],
        roles: ["body", "heading"],
        weights: [300, 900],
        mono: false,
        serif: true,
    },
    {
        id: "noto-serif",
        family: "Noto Serif Variable",
        label: "Noto Serif",
        scripts: ["latin"],
        roles: ["body", "heading"],
        weights: [100, 900],
        mono: false,
        serif: true,
    },
    {
        id: "jetbrains-mono",
        family: "JetBrains Mono Variable",
        label: "JetBrains Mono",
        scripts: ["latin"],
        roles: ["code"],
        weights: [100, 800],
        mono: true,
        serif: false,
    },
    {
        id: "fira-code",
        family: "Fira Code Variable",
        label: "Fira Code",
        scripts: ["latin"],
        roles: ["code"],
        weights: [300, 700],
        mono: true,
        serif: false,
    },
];

export const DEFAULT_FONTS: Record<FontRole, string> = {
    body: "vazirmatn",
    heading: "vazirmatn",
    code: "jetbrains-mono",
};

/** The fonts that a picker offers for one role. */
export function fontsFor(role: FontRole): readonly FontEntry[] {
    return FONTS.filter((font) => font.roles.includes(role));
}

export function fontById(id: string): FontEntry | undefined {
    return FONTS.find((font) => font.id === id);
}

/**
 * The CSS `font-family` value. The chosen font comes first. The site fonts
 * follow, so Persian letters never fall to a font that has no Persian glyphs
 * and Latin letters never fall to a font that has no Latin glyphs. The last
 * names are system fonts, for the moment before a font file arrives.
 */
export function fontStack(font: FontEntry): string {
    const quoted = `"${font.family}"`;
    if (font.mono) return `${quoted}, ui-monospace, Menlo, Consolas, monospace`;
    return `${quoted}, "Estedad HW", "Noto Sans HW", Tahoma, "Segoe UI", system-ui, sans-serif`;
}

/** The weight of bold text and headings, kept inside the range of the font. */
export function boldWeight(font: FontEntry): number {
    return Math.min(Math.max(700, font.weights[0]), font.weights[1]);
}

/*
 * Loads the files of one font. Each loader is a dynamic import of the CSS of
 * a pinned `@fontsource` package. The bundler turns it into a separate
 * stylesheet and font files from this site. Nothing loads until the user
 * picks the font. A stylesheet that loads once stays in the page.
 */

const LOADERS: Record<string, () => Promise<unknown>> = {
    vazirmatn: () => import("@fontsource-variable/vazirmatn/index.css"),
    estedad: () => import("@fontsource-variable/estedad/index.css"),
    "noto-naskh-arabic": () => import("@fontsource-variable/noto-naskh-arabic/index.css"),
    lalezar: () => import("@fontsource/lalezar/index.css"),
    inter: () => import("@fontsource-variable/inter/index.css"),
    "noto-sans": () => import("@fontsource-variable/noto-sans/index.css"),
    merriweather: () => import("@fontsource-variable/merriweather/index.css"),
    "noto-serif": () => import("@fontsource-variable/noto-serif/index.css"),
    "jetbrains-mono": () => import("@fontsource-variable/jetbrains-mono/index.css"),
    "fira-code": () => import("@fontsource-variable/fira-code/index.css"),
};

const started = new Map<string, Promise<unknown>>();

/** Loads the stylesheet of a font. The same font loads only once. */
export function loadFontCss(id: string): Promise<unknown> {
    const loader = LOADERS[id];
    if (!loader) return Promise.resolve();
    let pending = started.get(id);
    if (!pending) {
        pending = loader().catch(() => {
            // Let the next try start again.
            started.delete(id);
        });
        started.set(id, pending);
    }
    return pending;
}

/** The font ids that have a loader. The unit test compares them with the font list. */
export const LOADER_IDS: readonly string[] = Object.keys(LOADERS);

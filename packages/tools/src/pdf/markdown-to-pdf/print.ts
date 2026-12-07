import { loadFontCss } from "./font-loaders";
import {
    fontShorthands,
    fontsInUse,
    pageCss,
    pageDirection,
    styleVars,
    type Options,
} from "./logic";

/*
 * Prints the page. The tool puts a copy of the clean HTML at the end of
 * `<body>`, and the print style of the tool hides everything else. The
 * browser then prints real text, so the PDF text can be selected. The page
 * size comes from a constructed style sheet, because the site policy does not
 * allow a `<style>` element or a `style` attribute made by a script.
 */

let cleanupLast: (() => void) | null = null;

/** Waits until the fonts of the options have loaded the letters of the text. */
export async function prepareFonts(options: Options, text: string): Promise<void> {
    await Promise.all(fontsInUse(options).map((font) => loadFontCss(font.id)));
    await loadFontCss("estedad");
    if (typeof document === "undefined" || !document.fonts) return;
    // The browser loads only the font files for the letters it must draw.
    const sample = text.slice(0, 4000) || "a";
    await Promise.all(
        fontShorthands(options).map((shorthand) =>
            document.fonts.load(shorthand, sample).catch(() => []),
        ),
    );
    await document.fonts.ready;
}

/** Opens the print dialog with the page. `title` becomes the PDF file name. */
export function printPage(html: string, title: string, options: Options): void {
    cleanupLast?.();
    const root = document.createElement("div");
    root.className = "hw-md hw-md-print-root";
    for (const [name, value] of Object.entries(styleVars(options)))
        root.style.setProperty(name, value);
    root.dir = pageDirection(options.direction);
    // The page has no margin (see `pageCss`). A table gives each page its top
    // and bottom space: a browser repeats the header and the footer of a table
    // on every page. The side space is the padding of the root.
    const gap = () => {
        const row = document.createElement("tr");
        const cell = document.createElement("td");
        const space = document.createElement("div");
        space.className = "hw-md-gap";
        cell.append(space);
        row.append(cell);
        return row;
    };
    const frame = document.createElement("table");
    frame.className = "hw-md-frame";
    const head = frame.createTHead();
    head.append(gap());
    const foot = frame.createTFoot();
    foot.append(gap());
    const cell = frame.createTBody().insertRow().insertCell();
    cell.className = "hw-md-content";
    cell.innerHTML = html;
    root.append(frame);

    const previousTitle = document.title;
    let sheet: CSSStyleSheet | null = null;
    if ("adoptedStyleSheets" in document && typeof CSSStyleSheet === "function") {
        sheet = new CSSStyleSheet();
        sheet.replaceSync(pageCss(options));
        document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    }
    document.body.append(root);
    document.body.classList.add("hw-md-printing");
    document.title = title;

    const cleanup = () => {
        window.removeEventListener("afterprint", cleanup);
        root.remove();
        document.body.classList.remove("hw-md-printing");
        document.title = previousTitle;
        if (sheet)
            document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
                (item) => item !== sheet,
            );
        if (cleanupLast === cleanup) cleanupLast = null;
    };
    cleanupLast = cleanup;
    window.addEventListener("afterprint", cleanup);
    window.print();
}

/** Removes a page that a print left behind. Call it when the tool closes. */
export function clearPrint(): void {
    cleanupLast?.();
}

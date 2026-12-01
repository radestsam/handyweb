import { ToolFailure } from "@handyweb/core/runtime";
import {
    checkPages,
    layoutText,
    paginate,
    PIXELS_PER_POINT,
    type Line,
    type PageSetup,
} from "./logic";

const noCanvas = () =>
    new ToolFailure("unsupported", {
        fa: "مرورگر Canvas ندارد.",
        en: "The browser has no canvas.",
    });

/**
 * Draws the text on canvas pages and returns one PNG for each page. The
 * browser shapes the text with the site font, so Persian letters join
 * correctly.
 */
export async function renderPages(
    text: string,
    setup: PageSetup,
    onProgress?: (done: number, total: number) => void,
): Promise<Uint8Array[]> {
    const scale = PIXELS_PER_POINT;
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    const font = `400 ${setup.fontPoints * scale}px ${family}`;
    // The site fonts load on demand. Wait for the letters of this text.
    await document.fonts.load(font, text.slice(0, 2000)).catch(() => []);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(setup.width * scale);
    canvas.height = Math.round(setup.height * scale);
    const context = canvas.getContext("2d");
    if (!context) throw noCanvas();
    context.font = font;
    const measure = (value: string) => context.measureText(value).width;
    // Wrap with the direction of each paragraph, so the width is the same either way.
    const lines = layoutText(text, setup.textWidth * scale, measure);
    const pages = paginate(lines, setup.linesPerPage);
    checkPages(pages.length);
    const output: Uint8Array[] = [];
    for (const [index, page] of pages.entries()) {
        draw(context, canvas, page, setup, font);
        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/png"),
        );
        if (!blob)
            throw new ToolFailure("unsupported", {
                fa: "ساخت تصویر برگه نشد.",
                en: "The page image could not be made.",
            });
        output.push(new Uint8Array(await blob.arrayBuffer()));
        onProgress?.(index + 1, pages.length);
    }
    canvas.width = 0;
    canvas.height = 0;
    return output;
}

/** Draws one page: a white background and the lines. */
function draw(
    context: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    lines: Line[],
    setup: PageSetup,
    font: string,
): void {
    const scale = PIXELS_PER_POINT;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.font = font;
    context.fillStyle = "#111111";
    context.textBaseline = "alphabetic";
    for (const [row, line] of lines.entries()) {
        if (line.text === "") continue;
        const baseline = (setup.margin + (row + 0.8) * setup.lineHeight) * scale;
        context.direction = line.rtl ? "rtl" : "ltr";
        context.textAlign = line.rtl ? "right" : "left";
        const x = line.rtl ? (setup.width - setup.margin) * scale : setup.margin * scale;
        context.fillText(line.text, x, baseline);
    }
}

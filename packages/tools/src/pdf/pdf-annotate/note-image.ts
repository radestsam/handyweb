import { ToolFailure } from "@handyweb/core/runtime";
import type { NoteImage } from "./logic";

/** The font size of the canvas, in pixels. The picture is scaled to the real size. */
const FONT_PX = 96;
const MAX_WIDTH = 8192;

/** True when the first letter with a direction is right-to-left (Persian, Arabic, Hebrew). */
function isRtl(text: string): boolean {
    const match = /[\p{Script=Arabic}\p{Script=Hebrew}]|[A-Za-z\p{Script=Latin}]/u.exec(text);
    return match !== null && /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(match[0]);
}

/**
 * Draws the note with the site font. The browser shapes the text, so Persian
 * letters join correctly. The result is a PNG and a size in PDF points: the
 * text height equals `size`.
 */
export async function renderNoteImage(
    text: string,
    size: number,
    color: string,
): Promise<NoteImage> {
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    let px = FONT_PX;
    let font = `500 ${px}px ${family}`;
    // The site fonts load on demand. Wait for the letters of this text.
    await document.fonts.load(font, text).catch(() => []);
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context)
        throw new ToolFailure("unsupported", {
            fa: "مرورگر Canvas ندارد.",
            en: "The browser has no canvas.",
        });
    const measure = () => {
        context.font = font;
        context.direction = isRtl(text) ? "rtl" : "ltr";
        return context.measureText(text);
    };
    let metrics = measure();
    if (metrics.width > MAX_WIDTH - px) {
        px = Math.floor((px * (MAX_WIDTH - px)) / metrics.width);
        font = `500 ${px}px ${family}`;
        metrics = measure();
    }
    const pad = Math.ceil(px * 0.1);
    const ascent = Math.ceil(metrics.actualBoundingBoxAscent || px * 0.8);
    const descent = Math.ceil(metrics.actualBoundingBoxDescent || px * 0.3);
    canvas.width = Math.max(1, Math.ceil(metrics.width) + 2 * pad);
    canvas.height = Math.max(1, ascent + descent + 2 * pad);
    // Changing the canvas size resets the context, so set the text style again.
    measure();
    context.fillStyle = color;
    context.textAlign = "center";
    context.textBaseline = "alphabetic";
    context.fillText(text, canvas.width / 2, pad + ascent);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    // The scale follows the wanted size, not the shrunk font of a long text.
    const scale = size / FONT_PX;
    const width = canvas.width * scale;
    const height = canvas.height * scale;
    canvas.width = 0;
    canvas.height = 0;
    if (!blob)
        throw new ToolFailure("unsupported", {
            fa: "ساخت تصویر یادداشت نشد.",
            en: "The note image could not be made.",
        });
    return { png: new Uint8Array(await blob.arrayBuffer()), width, height };
}

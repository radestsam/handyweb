import { ToolFailure } from "@handyweb/core/runtime";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { COMPARE_WIDTH, diffPixels, type PixelDiff } from "./logic";

function makeCanvas(width: number, height: number) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context)
        throw new ToolFailure("unsupported", {
            fa: "مرورگر Canvas ندارد.",
            en: "The browser has no canvas.",
        });
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, width, height);
    return { canvas, context };
}

/** Draws one page on a white canvas of a fixed size, scaled to the canvas width. */
async function pixelsOf(
    pdf: PDFDocumentProxy,
    pageNumber: number,
    width: number,
    height: number,
): Promise<Uint8ClampedArray> {
    const page = await pdf.getPage(pageNumber);
    const { canvas, context } = makeCanvas(width, height);
    try {
        const base = page.getViewport({ scale: 1 });
        const viewport = page.getViewport({ scale: width / base.width });
        await page.render({ canvas, viewport }).promise;
        return context.getImageData(0, 0, width, height).data;
    } finally {
        page.cleanup();
        canvas.width = 0;
        canvas.height = 0;
    }
}

/**
 * Compares page `pageNumber` of two PDFs as pictures. Both pages are drawn at
 * the same width, and the canvas has the height of the first page.
 */
export async function comparePictures(
    first: PDFDocumentProxy,
    second: PDFDocumentProxy,
    pageNumber: number,
): Promise<{ diff: PixelDiff; png: Blob; width: number; height: number }> {
    const sheet = await first.getPage(pageNumber);
    const base = sheet.getViewport({ scale: 1 });
    sheet.cleanup();
    const width = COMPARE_WIDTH;
    const height = Math.max(1, Math.round((COMPARE_WIDTH * base.height) / base.width));
    const a = await pixelsOf(first, pageNumber, width, height);
    const b = await pixelsOf(second, pageNumber, width, height);
    const diff = diffPixels(a, b);
    const { canvas, context } = makeCanvas(width, height);
    context.putImageData(
        new ImageData(diff.image as Uint8ClampedArray<ArrayBuffer>, width, height),
        0,
        0,
    );
    const png = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    canvas.width = 0;
    canvas.height = 0;
    if (!png)
        throw new ToolFailure("unsupported", {
            fa: "ساخت تصویر نشد.",
            en: "The image could not be made.",
        });
    return { diff, png, width, height };
}

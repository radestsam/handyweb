import { ToolFailure } from "@handyweb/core/runtime";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { renderScale } from "../shared/render";
import { REDACT_DPI, type PageImage, type Redaction } from "./logic";

/**
 * Draws one page with pdf.js and paints the boxes in solid black on the
 * pixels. The picture has no text layer, so nothing under a box stays.
 */
export async function burnPage(
    pdf: PDFDocumentProxy,
    pageNumber: number,
    boxes: Redaction[],
): Promise<PageImage> {
    const page = await pdf.getPage(pageNumber);
    try {
        const base = page.getViewport({ scale: 1 });
        const scale = renderScale(base.width, base.height, REDACT_DPI);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.floor(viewport.width));
        canvas.height = Math.max(1, Math.floor(viewport.height));
        const context = canvas.getContext("2d");
        if (!context)
            throw new ToolFailure("unsupported", {
                fa: "مرورگر Canvas ندارد.",
                en: "The browser has no canvas.",
            });
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, viewport }).promise;
        // The canvas can be a pixel smaller than the viewport, so use its own ratio.
        const ratioX = canvas.width / base.width;
        const ratioY = canvas.height / base.height;
        context.fillStyle = "#000000";
        for (const box of boxes) {
            // Round outward, so no pixel of the marked area stays.
            const left = Math.floor(box.x * ratioX);
            const top = Math.floor(box.y * ratioY);
            const right = Math.ceil((box.x + box.width) * ratioX);
            const bottom = Math.ceil((box.y + box.height) * ratioY);
            context.fillRect(left, top, right - left, bottom - top);
        }
        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/png"),
        );
        canvas.width = 0;
        canvas.height = 0;
        if (!blob)
            throw new ToolFailure("unsupported", {
                fa: "ساخت تصویر نشد. شاید برگه برای این مرورگر بیش از اندازه بزرگ است.",
                en: "The image could not be made. The page may be too large for this browser.",
            });
        return { png: new Uint8Array(await blob.arrayBuffer()) };
    } finally {
        page.cleanup();
    }
}

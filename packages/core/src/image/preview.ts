/*
 * Live previews for image tools. A tool draws its result with one function,
 * `draw(context, source, scale)`. The page calls it on a small copy of the
 * image each time a setting changes, and the download calls it again on the
 * full image. So the preview and the file always come from the same code.
 */

/** The longest side of the preview copy, in pixels. */
export const PREVIEW_SIDE = 1200;

export interface PreviewSource {
    /** The small copy, or the full bitmap when the image is small already. */
    image: ImageBitmap;
    /** The size of the copy divided by the size of the full image (at most 1). */
    scale: number;
}

/** The scale that fits a width and a height inside `side` pixels, at most 1. */
export function previewScale(width: number, height: number, side = PREVIEW_SIDE): number {
    return Math.min(1, side / Math.max(width, height, 1));
}

/** The size of something of the full size, drawn at a scale, in whole pixels (at least 1). */
export function scaledSize(
    width: number,
    height: number,
    scale: number,
): { width: number; height: number } {
    return {
        width: Math.max(1, Math.round(width * scale)),
        height: Math.max(1, Math.round(height * scale)),
    };
}

/** Makes the small copy that the preview draws from. Close it when the image changes. */
export async function makePreviewSource(
    bitmap: ImageBitmap,
    side = PREVIEW_SIDE,
): Promise<PreviewSource> {
    const scale = previewScale(bitmap.width, bitmap.height, side);
    if (scale === 1) return { image: bitmap, scale };
    const size = scaledSize(bitmap.width, bitmap.height, scale);
    const image = await createImageBitmap(bitmap, {
        resizeWidth: size.width,
        resizeHeight: size.height,
        resizeQuality: "high",
    });
    return { image, scale: image.width / bitmap.width };
}

/**
 * Calls `run` once on the next animation frame. A new request before that
 * frame replaces the old one, so fast changes (a slider) draw once per frame.
 */
export function frameScheduler(): { request: (run: () => void) => void; cancel: () => void } {
    let id: number | null = null;
    let job: (() => void) | null = null;
    return {
        request(run) {
            job = run;
            if (id !== null) return;
            id = requestAnimationFrame(() => {
                id = null;
                const current = job;
                job = null;
                current?.();
            });
        },
        cancel() {
            if (id !== null) cancelAnimationFrame(id);
            id = null;
            job = null;
        },
    };
}

import { useEffect, useRef, useState } from "react";
import {
    frameScheduler,
    makePreviewSource,
    scaledSize,
    type PreviewSource,
} from "../image/preview";
import { cx } from "./cx";

/** The small copy of a bitmap for live previews. It is made again, and the old one closed, when the bitmap changes. */
export function usePreviewSource(bitmap: ImageBitmap | null | undefined): PreviewSource | null {
    const [made, setMade] = useState<{ from: ImageBitmap; source: PreviewSource } | null>(null);
    useEffect(() => {
        if (!bitmap) return;
        let current = true;
        let created: PreviewSource | null = null;
        void makePreviewSource(bitmap).then((source) => {
            created = source;
            if (current) setMade({ from: bitmap, source });
            else if (source.image !== bitmap) source.image.close();
        });
        return () => {
            current = false;
            if (created && created.image !== bitmap) created.image.close();
        };
    }, [bitmap]);
    return made && made.from === bitmap ? made.source : null;
}

/**
 * A canvas that shows the result of a tool while the settings change. `draw`
 * gets the small copy and its scale; the tool calls the same function on the
 * full image for the download. The canvas is redrawn at most once per frame.
 */
export function LivePreview({
    source,
    width,
    height,
    draw,
    label,
    fill = false,
    readPixels = false,
}: {
    source: PreviewSource | null;
    /** The size of the full result. */
    width: number;
    height: number;
    draw: (context: CanvasRenderingContext2D, image: ImageBitmap, scale: number) => void;
    label: string;
    /** Fill the parent box (for tools that draw on top of the preview). */
    fill?: boolean;
    /** The draw function reads pixels back (getImageData), so the canvas keeps them on the CPU. */
    readPixels?: boolean;
}) {
    const canvas = useRef<HTMLCanvasElement>(null);
    const scheduler = useRef(frameScheduler());
    const scale = source?.scale ?? 1;
    const size = scaledSize(width, height, scale);

    useEffect(() => {
        const element = canvas.current;
        if (!element || !source) return;
        scheduler.current.request(() => {
            const context = element.getContext("2d", { willReadFrequently: readPixels });
            if (!context) return;
            context.setTransform(1, 0, 0, 1, 0, 0);
            context.clearRect(0, 0, element.width, element.height);
            context.imageSmoothingEnabled = true;
            context.imageSmoothingQuality = "high";
            draw(context, source.image, source.scale);
        });
    });
    useEffect(() => {
        const current = scheduler.current;
        return () => current.cancel();
    }, []);

    return (
        <canvas
            ref={canvas}
            width={size.width}
            height={size.height}
            role="img"
            aria-label={label}
            data-tool-preview=""
            className={cx(
                "bg-[repeating-conic-gradient(var(--hw-border)_0_25%,transparent_0_50%)] bg-[length:16px_16px]",
                fill
                    ? "block size-full"
                    : "max-h-[28rem] max-w-full self-center rounded-lg object-contain",
            )}
        />
    );
}

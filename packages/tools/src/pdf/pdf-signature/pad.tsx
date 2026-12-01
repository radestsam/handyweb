import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Button, Segmented } from "@handyweb/core/ui";
import type { Locale } from "@handyweb/core/i18n";

const WIDTH = 720;
const HEIGHT = 240;
const INKS = { black: "#111111", blue: "#1d4ed8" } as const;
type Ink = keyof typeof INKS;

const text = {
    ink: { fa: "رنگ قلم", en: "Pen color" },
    black: { fa: "مشکی", en: "Black" },
    blue: { fa: "آبی", en: "Blue" },
    clear: { fa: "پاک کردن", en: "Clear" },
    use: { fa: "استفاده از این امضا", en: "Use this signature" },
    label: { fa: "جای کشیدن امضا", en: "Signature drawing area" },
    hint: {
        fa: "با ماوس یا انگشت امضا کنید.",
        en: "Sign with a mouse or a finger.",
    },
} as const;

/** The pixel box of the drawn ink, or null when the canvas is empty. */
export function inkBounds(
    data: Uint8ClampedArray,
    width: number,
    height: number,
): { left: number; top: number; right: number; bottom: number } | null {
    let left = width;
    let top = height;
    let right = -1;
    let bottom = -1;
    for (let y = 0; y < height; y++)
        for (let x = 0; x < width; x++)
            if ((data[(y * width + x) * 4 + 3] ?? 0) > 8) {
                if (x < left) left = x;
                if (x > right) right = x;
                if (y < top) top = y;
                if (y > bottom) bottom = y;
            }
    return right < 0 ? null : { left, top, right, bottom };
}

/**
 * A drawing area for a signature. The picture is a PNG with a clear
 * background, cut to the ink, so the signature fits its place on the page.
 */
export function SignaturePad({ locale, onUse }: { locale: Locale; onUse: (png: Blob) => void }) {
    const t = (key: keyof typeof text) => text[key][locale];
    const canvas = useRef<HTMLCanvasElement>(null);
    const drawing = useRef<{ x: number; y: number } | null>(null);
    const [ink, setInk] = useState<Ink>("black");
    const [empty, setEmpty] = useState(true);

    useEffect(() => {
        const element = canvas.current;
        if (!element) return;
        element.width = WIDTH;
        element.height = HEIGHT;
    }, []);

    const at = (event: PointerEvent<HTMLCanvasElement>) => {
        const element = event.currentTarget;
        const box = element.getBoundingClientRect();
        return {
            x: ((event.clientX - box.left) / box.width) * WIDTH,
            y: ((event.clientY - box.top) / box.height) * HEIGHT,
        };
    };

    const stroke = (from: { x: number; y: number }, to: { x: number; y: number }) => {
        const context = canvas.current?.getContext("2d");
        if (!context) return;
        context.strokeStyle = INKS[ink];
        context.lineWidth = 4;
        context.lineCap = "round";
        context.lineJoin = "round";
        context.beginPath();
        context.moveTo(from.x, from.y);
        context.lineTo(to.x, to.y);
        context.stroke();
    };

    const clear = () => {
        const element = canvas.current;
        element?.getContext("2d")?.clearRect(0, 0, WIDTH, HEIGHT);
        setEmpty(true);
    };

    const use = () => {
        const element = canvas.current;
        const context = element?.getContext("2d");
        if (!element || !context) return;
        const bounds = inkBounds(context.getImageData(0, 0, WIDTH, HEIGHT).data, WIDTH, HEIGHT);
        if (!bounds) return;
        const pad = 6;
        const left = Math.max(0, bounds.left - pad);
        const top = Math.max(0, bounds.top - pad);
        const width = Math.min(WIDTH, bounds.right + pad) - left;
        const height = Math.min(HEIGHT, bounds.bottom + pad) - top;
        const cut = document.createElement("canvas");
        cut.width = width;
        cut.height = height;
        cut.getContext("2d")?.drawImage(element, left, top, width, height, 0, 0, width, height);
        cut.toBlob((blob) => {
            cut.width = 0;
            cut.height = 0;
            if (blob) onUse(blob);
        }, "image/png");
    };

    return (
        <div className="flex flex-col gap-3">
            <Segmented<Ink>
                legend={t("ink")}
                value={ink}
                onChange={setInk}
                options={[
                    { value: "black", label: t("black") },
                    { value: "blue", label: t("blue") },
                ]}
            />
            <canvas
                ref={canvas}
                role="img"
                aria-label={t("label")}
                className="aspect-3/1 w-full max-w-xl touch-none rounded-xl border border-dashed border-border bg-white"
                onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    const start = at(event);
                    drawing.current = start;
                    stroke(start, start);
                    setEmpty(false);
                }}
                onPointerMove={(event) => {
                    if (!drawing.current) return;
                    const next = at(event);
                    stroke(drawing.current, next);
                    drawing.current = next;
                }}
                onPointerUp={() => {
                    drawing.current = null;
                }}
                onPointerCancel={() => {
                    drawing.current = null;
                }}
                data-tool-pad=""
            />
            <p className="text-xs text-muted">{t("hint")}</p>
            <div className="flex flex-wrap gap-2">
                <Button onClick={clear} disabled={empty}>
                    {t("clear")}
                </Button>
                <Button variant="primary" onClick={use} disabled={empty} data-tool-use="">
                    {t("use")}
                </Button>
            </div>
        </div>
    );
}

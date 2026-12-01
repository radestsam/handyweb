import { useEffect, useId, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { downloadBlob, safeFileName } from "@handyweb/core/files";
import {
    checkCanvasSize,
    decodeImage,
    defaultOutputType,
    EXTENSIONS,
    renderToBlob,
    type DecodedImage,
    type OutputType,
} from "@handyweb/core/image";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import type { Locale } from "@handyweb/core";
import {
    Button,
    ErrorMessage,
    FileDrop,
    LivePreview,
    Segmented,
    UI_STRINGS,
    usePreviewSource,
} from "@handyweb/core/ui";
import { SourceCard } from "../shared/cards";
import { strings } from "./i18n";
import { boxBlur, pixelate, regionFrom, type Region } from "./logic";

export type Effect = "blur" | "pixelate";
type Target = "whole" | "area";
type Format = "same" | OutputType;

const FIELD =
    "min-h-11 rounded-xl border border-border bg-surface-2/60 px-3 text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

/** The shared page of the blur and pixelate tools. */
export function EffectTool({
    locale,
    effect,
    presetTarget,
}: {
    locale: Locale;
    effect: Effect;
    presetTarget?: unknown;
}) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const frame = useRef<HTMLDivElement>(null);
    const start = useRef<{ x: number; y: number } | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [image, setImage] = useState<DecodedImage | null>(null);
    const [target, setTarget] = useState<Target>(presetTarget === "area" ? "area" : "whole");
    const [region, setRegion] = useState<Region | null>(null);
    const [strength, setStrength] = useState(effect === "blur" ? 12 : 16);
    const [format, setFormat] = useState<Format>("same");
    const [error, setError] = useState<ToolError | null>(null);
    const [busy, setBusy] = useState(false);
    const ids = { strength: useId(), format: useId() };

    useEffect(() => () => image?.bitmap.close(), [image]);
    const preview = usePreviewSource(image?.bitmap);

    const reset = () => {
        setFile(null);
        setImage(null);
        setRegion(null);
        setError(null);
    };

    const open = async (picked: File) => {
        reset();
        setFile(picked);
        try {
            const decoded = await decodeImage(picked);
            checkCanvasSize(decoded.width, decoded.height);
            setImage(decoded);
        } catch (caught) {
            setError(toToolError(caught));
        }
    };

    const toImage = (event: ReactPointerEvent<HTMLElement>) => {
        const box = frame.current?.getBoundingClientRect();
        if (!box || !image) return { x: 0, y: 0 };
        return {
            x: ((event.clientX - box.left) / box.width) * image.width,
            y: ((event.clientY - box.top) / box.height) * image.height,
        };
    };
    const down = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (target !== "area" || !image) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        start.current = toImage(event);
    };
    const move = (event: ReactPointerEvent<HTMLDivElement>) => {
        if (!start.current || !image) return;
        const point = toImage(event);
        setRegion(
            regionFrom(
                start.current.x,
                start.current.y,
                point.x,
                point.y,
                image.width,
                image.height,
            ),
        );
    };
    const up = () => {
        start.current = null;
    };

    const type: OutputType = image
        ? format === "same"
            ? defaultOutputType(image.format)
            : format
        : "image/png";
    const canApply = image && (target === "whole" || region);

    /**
     * Draws the image and the effect from a source at a scale: the small copy
     * for the preview, the full image (scale 1) for the file. The region and
     * the strength are in full-image pixels, so they are scaled with the copy.
     */
    const draw = (context: CanvasRenderingContext2D, source: ImageBitmap, scale: number) => {
        const width = source.width;
        const height = source.height;
        if (type === "image/jpeg") {
            context.fillStyle = "#ffffff";
            context.fillRect(0, 0, width, height);
        }
        context.drawImage(source, 0, 0);
        if (target === "area" && !region) return;
        const area =
            target === "whole" || !region
                ? { x: 0, y: 0, width, height }
                : {
                      x: Math.floor(region.x * scale),
                      y: Math.floor(region.y * scale),
                      width: Math.max(1, Math.round(region.width * scale)),
                      height: Math.max(1, Math.round(region.height * scale)),
                  };
        const pixels = context.getImageData(area.x, area.y, area.width, area.height);
        const amount = Math.max(1, strength * scale);
        if (effect === "blur") boxBlur(pixels.data, area.width, area.height, amount);
        else pixelate(pixels.data, area.width, area.height, Math.max(2, amount));
        context.putImageData(pixels, area.x, area.y);
    };

    const name = (original: string, written: OutputType) =>
        safeFileName(
            `${original.replace(/\.[^.]+$/, "") || "image"}-${effect === "blur" ? "blurred" : "pixelated"}.${EXTENSIONS[written]}`,
        );

    const download = async () => {
        if (!image || !file) return;
        setBusy(true);
        setError(null);
        try {
            // Let the button show "working" before the pixels are changed.
            await new Promise((resolve) => setTimeout(resolve, 0));
            const blob = await renderToBlob(
                image.width,
                image.height,
                (context) => draw(context, image.bitmap, 1),
                type,
                0.92,
            );
            downloadBlob(blob, name(file.name, blob.type === type ? type : "image/png"));
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    if (!image || !file) {
        return (
            <div className="flex flex-col gap-4">
                <FileDrop
                    locale={locale}
                    accept="image/png,image/jpeg,image/webp,image/gif,image/bmp"
                    onFile={(picked) => void open(picked)}
                />
                {error && <ErrorMessage error={error} locale={locale} />}
                {effect === "blur" && <p className="text-xs text-muted">{t("blurWarning")}</p>}
            </div>
        );
    }

    const percent = (value: number, total: number) => `${(value / total) * 100}%`;

    return (
        <div className="flex flex-col gap-5">
            <SourceCard
                locale={locale}
                name={file.name}
                width={image.width}
                height={image.height}
                bytes={file.size}
                onReset={reset}
            />
            <Segmented<Target>
                legend={t("target")}
                value={target}
                onChange={(next) => {
                    setTarget(next);
                }}
                options={[
                    { value: "whole", label: t("whole") },
                    { value: "area", label: t("area") },
                ]}
            />
            {target === "area" && <p className="-mt-2 text-xs text-muted">{t("drawHelp")}</p>}

            {/* Image coordinates run left to right in both languages. */}
            <div
                dir="ltr"
                className="flex justify-center rounded-2xl border border-border bg-surface-2/60 p-3"
            >
                <div
                    ref={frame}
                    onPointerDown={down}
                    onPointerMove={move}
                    onPointerUp={up}
                    onPointerCancel={up}
                    className={`relative touch-none select-none ${target === "area" ? "cursor-crosshair" : ""}`}
                    // Fill the width, at most 28rem high, so a small picture is easy to draw on.
                    style={{
                        width: `min(100%, calc(28rem * ${image.width} / ${image.height}))`,
                        aspectRatio: `${image.width} / ${image.height}`,
                    }}
                    data-effect-frame=""
                >
                    <LivePreview
                        source={preview}
                        width={image.width}
                        height={image.height}
                        draw={draw}
                        label={t("preview")}
                        fill
                        readPixels
                    />
                    {target === "area" && region && (
                        <span
                            aria-hidden="true"
                            className="absolute border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.6)]"
                            style={{
                                insetInlineStart: percent(region.x, image.width),
                                top: percent(region.y, image.height),
                                width: percent(region.width, image.width),
                                height: percent(region.height, image.height),
                            }}
                            data-effect-region=""
                        />
                    )}
                </div>
            </div>

            <div className="flex flex-wrap items-end gap-4">
                <label
                    htmlFor={ids.strength}
                    className="flex min-w-48 flex-1 flex-col gap-1.5 text-xs font-semibold text-muted"
                >
                    <span>
                        {effect === "blur" ? t("blurStrength") : t("blockSize")}:{" "}
                        <span className="tabular-nums">{strength}</span>
                    </span>
                    <input
                        id={ids.strength}
                        type="range"
                        min={effect === "blur" ? 1 : 2}
                        max={effect === "blur" ? 60 : 96}
                        dir="ltr"
                        value={strength}
                        onChange={(event) => {
                            setStrength(Number(event.target.value));
                        }}
                        className="min-h-11 accent-primary"
                        data-effect-strength=""
                    />
                </label>
                <label
                    htmlFor={ids.format}
                    className="flex flex-col gap-1.5 text-xs font-semibold text-muted"
                >
                    {t("format")}
                    <select
                        id={ids.format}
                        value={format}
                        onChange={(event) => {
                            setFormat(event.target.value as Format);
                        }}
                        className={FIELD}
                    >
                        <option value="same">{t("same")}</option>
                        <option value="image/png">PNG</option>
                        <option value="image/jpeg">JPEG</option>
                        <option value="image/webp">WebP</option>
                    </select>
                </label>
            </div>
            <p className="text-xs text-muted">
                {effect === "blur" ? t("blurWarning") : t("pixelNote")}
            </p>

            <Button
                variant="primary"
                className="w-fit"
                onClick={() => void download()}
                disabled={!canApply || busy}
                data-tool-run=""
            >
                {busy ? UI_STRINGS.working[locale] : UI_STRINGS.download[locale]}
            </Button>
            {error && <ErrorMessage error={error} locale={locale} />}
            <input
                type="hidden"
                value={canApply ? name(file.name, type) : ""}
                readOnly
                data-tool-output=""
            />
        </div>
    );
}

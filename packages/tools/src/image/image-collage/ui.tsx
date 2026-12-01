import { useEffect, useId, useRef, useState } from "react";
import { downloadBlob, ObjectUrls } from "@handyweb/core/files";
import {
    decodeImage,
    makePreviewSource,
    previewScale,
    renderToBlob,
    type OutputType,
} from "@handyweb/core/image";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    ErrorMessage,
    FileDrop,
    LivePreview,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { shared } from "../shared/i18n";
import { strings } from "./i18n";
import { collageLayout, defaultColumns, MAX_IMAGES, placeImage, type Fit } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

const RATIOS: Record<string, number> = { "1:1": 1, "4:3": 0.75, "3:4": 4 / 3, "16:9": 9 / 16 };

interface Item {
    file: File;
    url: string;
}

export default function ImageCollage({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const urls = useRef(new ObjectUrls());
    const [items, setItems] = useState<Item[]>([]);
    const [columns, setColumns] = useState(0);
    const [width, setWidth] = useState("2000");
    const [ratio, setRatio] = useState("1:1");
    const [gap, setGap] = useState("16");
    const [fit, setFit] = useState<Fit>("cover");
    const [background, setBackground] = useState("#ffffff");
    const [format, setFormat] = useState<OutputType>("image/jpeg");
    // Each photo is decoded once: the full bitmap for the file, a small copy for the preview.
    const [decoded, setDecoded] = useState<
        Record<string, { full: ImageBitmap; small: ImageBitmap }>
    >({});
    const cache = useRef(new Map<string, { full: ImageBitmap; small: ImageBitmap }>());
    const [error, setError] = useState<ToolError | null>(null);
    const [busy, setBusy] = useState(false);
    const columnsId = useId();
    const colorId = useId();

    useEffect(() => {
        const store = urls.current;
        const bitmaps = cache.current;
        return () => {
            store.revokeAll();
            for (const { full, small } of bitmaps.values()) {
                if (small !== full) small.close();
                full.close();
            }
        };
    }, []);

    useEffect(() => {
        let current = true;
        void (async () => {
            for (const item of items) {
                if (cache.current.has(item.url)) continue;
                try {
                    const full = (await decodeImage(item.file)).bitmap;
                    const small = (await makePreviewSource(full, 600)).image;
                    cache.current.set(item.url, { full, small });
                } catch (caught) {
                    if (current) setError(toToolError(caught));
                }
            }
            if (current) setDecoded(Object.fromEntries(cache.current));
        })();
        return () => {
            current = false;
        };
    }, [items]);

    const cols = columns || defaultColumns(items.length);
    const add = (files: File[]) => {
        setError(null);
        const room = MAX_IMAGES - items.length;
        setItems([
            ...items,
            ...files.slice(0, room).map((file) => ({ file, url: urls.current.create(file) })),
        ]);
    };
    const move = (index: number, offset: number) => {
        const next = [...items];
        const [item] = next.splice(index, 1);
        next.splice(Math.min(Math.max(index + offset, 0), next.length), 0, item as Item);
        setItems(next);
    };

    const ready = items.length > 0 && items.every((item) => decoded[item.url]);
    const layout = collageLayout({
        count: Math.max(1, items.length),
        columns: cols,
        width: Number(width),
        cellRatio: RATIOS[ratio] ?? 1,
        gap: Number(gap),
    });
    const scale = previewScale(layout.width, layout.height);

    /** Draws the collage at a scale, with the full bitmaps (file) or the small copies (preview). */
    const draw = (context: CanvasRenderingContext2D, scale: number, size: "full" | "small") => {
        context.setTransform(scale, 0, 0, scale, 0, 0);
        context.fillStyle = background;
        context.fillRect(0, 0, layout.width, layout.height);
        items.forEach((item, i) => {
            const bitmaps = decoded[item.url];
            const cell = layout.cells[i];
            if (!bitmaps || !cell) return;
            const { full } = bitmaps;
            const source = bitmaps[size];
            const { from, to } = placeImage(full, cell, fit);
            const k = source.width / full.width;
            context.drawImage(
                source,
                from.x * k,
                from.y * k,
                from.width * k,
                from.height * k,
                to.x,
                to.y,
                to.width,
                to.height,
            );
        });
    };

    const download = async () => {
        setBusy(true);
        setError(null);
        try {
            const blob = await renderToBlob(
                layout.width,
                layout.height,
                (context) => draw(context, 1, "full"),
                format,
            );
            downloadBlob(
                blob,
                `collage.${format === "image/jpeg" ? "jpg" : format === "image/png" ? "png" : "webp"}`,
            );
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <FileDrop locale={locale} accept="image/*" hint={t("hint")} onFiles={add} />
            {items.length > 0 && (
                <ol className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    {items.map((item, index) => (
                        <li
                            key={item.url}
                            className="flex flex-col gap-1 rounded-xl border border-border bg-bg p-1"
                        >
                            <img
                                src={item.url}
                                alt={item.file.name}
                                className="aspect-square w-full rounded-lg object-cover"
                            />
                            <div className="flex justify-between">
                                <button
                                    type="button"
                                    className="rounded px-2 text-muted hover:text-text"
                                    aria-label={`${t("earlier")}: ${item.file.name}`}
                                    onClick={() => move(index, -1)}
                                    disabled={index === 0}
                                >
                                    ‹
                                </button>
                                <button
                                    type="button"
                                    className="rounded px-2 text-muted hover:text-text"
                                    aria-label={`${t("remove")}: ${item.file.name}`}
                                    onClick={() => {
                                        urls.current.revoke(item.url);
                                        const bitmaps = cache.current.get(item.url);
                                        if (bitmaps) {
                                            if (bitmaps.small !== bitmaps.full)
                                                bitmaps.small.close();
                                            bitmaps.full.close();
                                            cache.current.delete(item.url);
                                        }
                                        setItems(items.filter((_, i) => i !== index));
                                    }}
                                >
                                    ×
                                </button>
                                <button
                                    type="button"
                                    className="rounded px-2 text-muted hover:text-text"
                                    aria-label={`${t("later")}: ${item.file.name}`}
                                    onClick={() => move(index, 1)}
                                    disabled={index === items.length - 1}
                                >
                                    ›
                                </button>
                            </div>
                        </li>
                    ))}
                </ol>
            )}
            <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
                <div className="flex w-28 flex-col gap-1.5">
                    <label htmlFor={columnsId} className="text-xs font-semibold text-muted">
                        {t("columns")}
                    </label>
                    <input
                        id={columnsId}
                        type="number"
                        dir="ltr"
                        min={1}
                        max={MAX_IMAGES}
                        value={cols}
                        onChange={(event) => setColumns(Number(event.target.value) || 0)}
                        className={FIELD}
                    />
                </div>
                <Segmented<string>
                    legend={t("ratio")}
                    value={ratio}
                    onChange={setRatio}
                    options={Object.keys(RATIOS).map((value) => ({ value, label: value }))}
                />
                <Segmented<string>
                    legend={t("gap")}
                    value={gap}
                    onChange={setGap}
                    options={["0", "8", "16", "32"].map((value) => ({ value, label: value }))}
                />
                <Segmented<string>
                    legend={t("width")}
                    value={width}
                    onChange={setWidth}
                    options={["1200", "2000", "3000"].map((value) => ({ value, label: value }))}
                />
                <Segmented<Fit>
                    legend={t("fit")}
                    value={fit}
                    onChange={setFit}
                    options={[
                        { value: "cover", label: t("cover") },
                        { value: "contain", label: t("contain") },
                    ]}
                />
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={colorId} className="text-xs font-semibold text-muted">
                        {t("background")}
                    </label>
                    <input
                        id={colorId}
                        type="color"
                        value={background}
                        onChange={(event) => setBackground(event.target.value)}
                        className="h-11 w-16 rounded-lg border border-border bg-transparent"
                    />
                </div>
                <Segmented<OutputType>
                    legend={shared.format[locale]}
                    value={format}
                    onChange={setFormat}
                    options={[
                        { value: "image/jpeg", label: "JPEG" },
                        { value: "image/png", label: "PNG" },
                        { value: "image/webp", label: "WebP" },
                    ]}
                />
            </div>
            {ready && (
                <section
                    className="flex flex-col gap-3 rounded-2xl border border-border bg-bg p-4"
                    aria-label={shared.result[locale]}
                >
                    <LivePreview
                        source={{ image: decoded[items[0]!.url]!.small, scale }}
                        width={layout.width}
                        height={layout.height}
                        draw={(context) => draw(context, scale, "small")}
                        label={shared.result[locale]}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                        <span
                            className="tabular-nums"
                            dir="ltr"
                        >{`${layout.width} × ${layout.height}`}</span>
                        <Button
                            variant="primary"
                            disabled={busy}
                            onClick={() => void download()}
                            data-tool-run=""
                        >
                            {busy ? UI_STRINGS.working[locale] : UI_STRINGS.download[locale]}
                        </Button>
                    </div>
                </section>
            )}
            {items.length > 0 && !ready && !error && (
                <p className="text-sm text-muted">{UI_STRINGS.working[locale]}</p>
            )}
            {error && <ErrorMessage error={error} locale={locale} />}
            <input
                type="hidden"
                readOnly
                value={ready ? `${layout.width}x${layout.height}` : ""}
                data-tool-output=""
            />
            <p className="text-xs text-muted">{shared.metadata[locale]}</p>
        </div>
    );
}

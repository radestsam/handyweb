import { useEffect, useId, useRef, useState, type PointerEvent } from "react";
import { downloadBlob, formatBytes, ObjectUrls } from "@handyweb/core/files";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    ErrorMessage,
    FileDrop,
    Ltr,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { openWithPdfJs } from "../shared/pdfjs";
import { openPdf } from "../shared/pdflib";
import { renderPage } from "../shared/render";
import { strings } from "./i18n";
import {
    addSignature,
    checkImage,
    MAX_FILE_BYTES,
    MAX_WIDTH,
    MIN_WIDTH,
    signedName,
    targetPages,
    type PagesMode,
    type Placement,
    type SignatureImage,
} from "./logic";
import { SignaturePad } from "./pad";

/** The resolution of the page preview. */
const PREVIEW_DPI = 100;

type Source = "draw" | "upload";
interface Chosen {
    image: SignatureImage;
    url: string;
    /** Height divided by width of the picture. */
    ratio: number;
}

export default function PdfSignature({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const sizeId = useId();
    const urls = useRef(new ObjectUrls());
    const pdf = useRef<PDFDocumentProxy | null>(null);
    const run = useRef(0);
    const surface = useRef<SVGSVGElement>(null);
    const dragging = useRef(false);
    const [file, setFile] = useState<File | null>(null);
    const [bytes, setBytes] = useState<Uint8Array | null>(null);
    const [count, setCount] = useState(0);
    const [page, setPage] = useState(1);
    const [size, setSize] = useState<{ width: number; height: number } | null>(null);
    const [image, setImage] = useState<string | null>(null);
    const [source, setSource] = useState<Source>("draw");
    const [chosen, setChosen] = useState<Chosen | null>(null);
    const [placement, setPlacement] = useState<Placement | null>(null);
    const [width, setWidth] = useState(25);
    const [mode, setMode] = useState<PagesMode>("current");
    const [reading, setReading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    const closePdf = () => {
        const open = pdf.current;
        pdf.current = null;
        if (open) void open.loadingTask.destroy();
    };

    useEffect(() => {
        const store = urls.current;
        const counter = run;
        return () => {
            counter.current++;
            store.revokeAll();
            closePdf();
        };
    }, []);

    const reset = () => {
        run.current++;
        urls.current.revokeAll();
        closePdf();
        setFile(null);
        setBytes(null);
        setCount(0);
        setPage(1);
        setSize(null);
        setImage(null);
        setChosen(null);
        setPlacement(null);
        setResult(null);
        setError(null);
    };

    /** Draws the preview of one page. The signature picture has its own URL. */
    const show = async (pageNumber: number) => {
        const document = pdf.current;
        if (!document) return;
        const id = ++run.current;
        try {
            const sheet = await document.getPage(pageNumber);
            const view = sheet.getViewport({ scale: 1 });
            sheet.cleanup();
            const rendered = await renderPage(
                document,
                pageNumber,
                PREVIEW_DPI,
                "image/jpeg",
                0.85,
            );
            if (run.current !== id) return;
            if (image) urls.current.revoke(image);
            setImage(urls.current.create(rendered.blob));
            setSize({ width: view.width, height: view.height });
            setPage(pageNumber);
        } catch (caught) {
            if (run.current === id) setError(toToolError(caught));
        }
    };

    const open = async (picked: File) => {
        reset();
        const id = run.current;
        if (picked.size > MAX_FILE_BYTES) {
            setError({ code: "too-large", message: strings.tooLarge });
            return;
        }
        setReading(true);
        try {
            const data = new Uint8Array(await picked.arrayBuffer());
            await openPdf(data);
            const document = await openWithPdfJs(data);
            if (run.current !== id) {
                void document.loadingTask.destroy();
                return;
            }
            pdf.current = document;
            setFile(picked);
            setBytes(data);
            setCount(document.numPages);
            await show(1);
        } catch (caught) {
            if (run.current === id) setError(toToolError(caught));
        } finally {
            if (run.current === id) setReading(false);
        }
    };

    /** Takes a signature picture, from the pad or from a file. */
    const choose = async (blob: Blob) => {
        setError(null);
        setResult(null);
        try {
            const data = new Uint8Array(await blob.arrayBuffer());
            const checked = checkImage(data);
            const bitmap = await createImageBitmap(blob);
            const ratio = bitmap.height / bitmap.width;
            bitmap.close();
            if (chosen) urls.current.revoke(chosen.url);
            setChosen({ image: checked, url: urls.current.create(blob), ratio });
        } catch (caught) {
            setError(toToolError(caught));
        }
    };

    const place = (event: PointerEvent<SVGSVGElement>) => {
        const element = surface.current;
        if (!element) return;
        const box = element.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) return;
        setPlacement({
            cx: Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1),
            cy: Math.min(Math.max((event.clientY - box.top) / box.height, 0), 1),
            width: width / 100,
        });
        setResult(null);
    };

    const apply = async () => {
        if (!file || !bytes) return;
        if (!chosen) {
            setError({ code: "invalid-input", message: strings.needSignature });
            return;
        }
        if (!placement) {
            setError({ code: "invalid-input", message: strings.needPlace });
            return;
        }
        setBusy(true);
        setError(null);
        setResult(null);
        try {
            const output = await addSignature(
                bytes,
                chosen.image,
                { ...placement, width: width / 100 },
                targetPages(mode, page, count),
            );
            setResult({
                blob: new Blob([output as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                name: signedName(file.name),
            });
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    if (!file || !bytes)
        return (
            <div className="flex flex-col gap-5">
                {reading ? (
                    <p className="text-sm text-muted">{t("reading")}</p>
                ) : (
                    <FileDrop
                        locale={locale}
                        accept="application/pdf,.pdf"
                        onFile={(picked) => void open(picked)}
                    />
                )}
                {error && <ErrorMessage error={error} locale={locale} />}
                <p className="text-xs text-muted">{t("note")}</p>
            </div>
        );

    // The box of the signature in page points, for the preview.
    const box =
        size && placement && chosen
            ? (() => {
                  const w = Math.min(Math.max(width / 100, MIN_WIDTH), MAX_WIDTH) * size.width;
                  const h = Math.min(w * chosen.ratio, size.height);
                  const wFit = h < w * chosen.ratio ? h / chosen.ratio : w;
                  return {
                      x: Math.min(
                          Math.max(placement.cx * size.width - wFit / 2, 0),
                          size.width - wFit,
                      ),
                      y: Math.min(Math.max(placement.cy * size.height - h / 2, 0), size.height - h),
                      width: wFit,
                      height: h,
                  };
              })()
            : null;

    return (
        <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
                <div className="min-w-0 flex-1 text-sm">
                    <Ltr className="block truncate font-semibold">{file.name}</Ltr>
                    <span className="text-xs text-muted tabular-nums">
                        {number.format(count)} {t("pages")} · {formatBytes(file.size, locale)}
                    </span>
                </div>
                <Button onClick={reset} disabled={busy}>
                    {t("another")}
                </Button>
            </div>

            {chosen ? (
                <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
                    <img
                        src={chosen.url}
                        alt={t("chosen")}
                        className="h-16 w-auto max-w-48 rounded-lg bg-white object-contain"
                    />
                    <Button
                        onClick={() => {
                            urls.current.revoke(chosen.url);
                            setChosen(null);
                            setResult(null);
                        }}
                    >
                        {t("change")}
                    </Button>
                </div>
            ) : (
                <div className="flex flex-col gap-4">
                    <Segmented<Source>
                        legend={t("source")}
                        value={source}
                        onChange={setSource}
                        options={[
                            { value: "draw", label: t("draw") },
                            { value: "upload", label: t("upload") },
                        ]}
                    />
                    {source === "draw" ? (
                        <SignaturePad locale={locale} onUse={(blob) => void choose(blob)} />
                    ) : (
                        <FileDrop
                            locale={locale}
                            accept="image/png,image/jpeg"
                            hint={t("uploadHint")}
                            onFile={(picked) => void choose(picked)}
                        />
                    )}
                </div>
            )}

            <div className="flex flex-wrap items-center gap-2">
                <Button
                    onClick={() => void show(page - 1)}
                    disabled={busy || page <= 1}
                    data-tool-previous=""
                >
                    {t("previous")}
                </Button>
                <span className="text-sm tabular-nums" aria-live="polite">
                    {t("pageOf")} {number.format(page)} {t("of")} {number.format(count)}
                </span>
                <Button
                    onClick={() => void show(page + 1)}
                    disabled={busy || page >= count}
                    data-tool-next=""
                >
                    {t("next")}
                </Button>
            </div>
            <p className="text-sm">{t("place")}</p>

            {size && image && (
                <svg
                    ref={surface}
                    viewBox={`0 0 ${size.width} ${size.height}`}
                    role="img"
                    aria-label={`${t("preview")} ${number.format(page)}`}
                    className="h-auto w-full max-w-2xl touch-none select-none rounded-xl border border-border bg-white"
                    onPointerDown={(event) => {
                        event.currentTarget.setPointerCapture(event.pointerId);
                        dragging.current = true;
                        place(event);
                    }}
                    onPointerMove={(event) => {
                        if (dragging.current) place(event);
                    }}
                    onPointerUp={() => {
                        dragging.current = false;
                    }}
                    onPointerCancel={() => {
                        dragging.current = false;
                    }}
                    data-tool-surface=""
                >
                    <image href={image} x={0} y={0} width={size.width} height={size.height} />
                    {box && chosen && (
                        <image
                            href={chosen.url}
                            x={box.x}
                            y={box.y}
                            width={box.width}
                            height={box.height}
                            data-tool-signature=""
                        />
                    )}
                </svg>
            )}

            <label
                htmlFor={sizeId}
                className="flex flex-col gap-1.5 text-xs font-semibold text-muted"
            >
                <span>
                    {t("size")}: <span className="tabular-nums">{number.format(width)}%</span>
                </span>
                <input
                    id={sizeId}
                    type="range"
                    min={Math.round(MIN_WIDTH * 100)}
                    max={Math.round(MAX_WIDTH * 100)}
                    step={1}
                    value={width}
                    onChange={(event) => {
                        setWidth(Number(event.target.value));
                        setResult(null);
                    }}
                    className="min-h-11 max-w-xl accent-primary"
                />
            </label>
            <Segmented<PagesMode>
                legend={t("onPages")}
                value={mode}
                onChange={(value) => {
                    setMode(value);
                    setResult(null);
                }}
                options={[
                    { value: "current", label: t("current") },
                    { value: "first", label: t("first") },
                    { value: "last", label: t("last") },
                    { value: "all", label: t("all") },
                ]}
            />

            <Button
                variant="primary"
                className="w-fit"
                onClick={() => void apply()}
                disabled={busy}
                data-tool-run=""
            >
                {busy ? UI_STRINGS.working[locale] : t("apply")}
            </Button>
            {error && <ErrorMessage error={error} locale={locale} />}

            {result && (
                <section
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-bg p-4 text-sm"
                    aria-label={t("result")}
                >
                    <div className="min-w-0">
                        <Ltr className="block truncate font-semibold">{result.name}</Ltr>
                        <span className="text-xs text-muted tabular-nums">
                            {formatBytes(result.blob.size, locale)}
                        </span>
                    </div>
                    <Button
                        variant="primary"
                        onClick={() => downloadBlob(result.blob, result.name)}
                    >
                        {UI_STRINGS.download[locale]}
                    </Button>
                </section>
            )}
            <p className="text-xs text-muted">{t("note")}</p>
            <input
                type="hidden"
                value={result ? String(result.blob.size) : ""}
                readOnly
                data-tool-output=""
            />
        </div>
    );
}

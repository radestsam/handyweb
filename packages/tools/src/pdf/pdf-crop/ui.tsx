import { useEffect, useRef, useState, type PointerEvent } from "react";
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
    cropPdf,
    croppedName,
    MAX_FILE_BYTES,
    MIN_KEEP,
    targetPages,
    type Margins,
    type PagesMode,
} from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";
/** The resolution of the page preview. */
const PREVIEW_DPI = 100;
const SIDES = ["top", "right", "bottom", "left"] as const;
type Side = (typeof SIDES)[number];
const NONE: Margins = { top: 0, right: 0, bottom: 0, left: 0 };

/** Rounds a share to a percentage with one decimal. */
const percent = (share: number) => Math.round(share * 1000) / 10;

export default function PdfCrop({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const urls = useRef(new ObjectUrls());
    const pdf = useRef<PDFDocumentProxy | null>(null);
    const run = useRef(0);
    const surface = useRef<SVGSVGElement>(null);
    const [file, setFile] = useState<File | null>(null);
    const [bytes, setBytes] = useState<Uint8Array | null>(null);
    const [count, setCount] = useState(0);
    const [page, setPage] = useState(1);
    const [size, setSize] = useState<{ width: number; height: number } | null>(null);
    const [image, setImage] = useState<string | null>(null);
    const [margins, setMargins] = useState<Margins>(NONE);
    const [fields, setFields] = useState<Record<Side, string>>({
        top: "0",
        right: "0",
        bottom: "0",
        left: "0",
    });
    const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
    const [mode, setMode] = useState<PagesMode>("all");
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

    const setAll = (next: Margins) => {
        setMargins(next);
        setFields({
            top: String(percent(next.top)),
            right: String(percent(next.right)),
            bottom: String(percent(next.bottom)),
            left: String(percent(next.left)),
        });
        setResult(null);
    };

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
        setAll(NONE);
        setDrag(null);
        setError(null);
    };

    /** Draws the preview of one page. */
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
            urls.current.revokeAll();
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

    /** The point of a pointer event, as shares of the shown page. */
    const share = (event: PointerEvent<SVGSVGElement>): { x: number; y: number } | null => {
        const element = surface.current;
        if (!element) return null;
        const box = element.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) return null;
        return {
            x: Math.min(Math.max((event.clientX - box.left) / box.width, 0), 1),
            y: Math.min(Math.max((event.clientY - box.top) / box.height, 0), 1),
        };
    };

    const dragTo = (from: { x: number; y: number }, to: { x: number; y: number }) => {
        const left = Math.min(from.x, to.x);
        const right = Math.max(from.x, to.x);
        const top = Math.min(from.y, to.y);
        const bottom = Math.max(from.y, to.y);
        setAll({ left, top, right: 1 - right, bottom: 1 - bottom });
    };

    const edit = (side: Side, value: string) => {
        setFields((current) => ({ ...current, [side]: value }));
        const parsed = value.trim() === "" ? 0 : Number(value);
        setMargins((current) => ({
            ...current,
            [side]: Number.isFinite(parsed) ? parsed / 100 : Number.NaN,
        }));
        setResult(null);
    };

    const apply = async () => {
        if (!file || !bytes) return;
        setBusy(true);
        setError(null);
        setResult(null);
        try {
            const output = await cropPdf(bytes, margins, targetPages(mode, page, count));
            setResult({
                blob: new Blob([output as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                name: croppedName(file.name),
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

    // The part that stays, in page points. Broken fields draw nothing.
    const keep =
        size && Object.values(margins).every((value) => Number.isFinite(value))
            ? {
                  x: Math.min(margins.left, 1) * size.width,
                  y: Math.min(margins.top, 1) * size.height,
                  width: Math.max(1 - margins.left - margins.right, MIN_KEEP / 5) * size.width,
                  height: Math.max(1 - margins.top - margins.bottom, MIN_KEEP / 5) * size.height,
              }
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

            <p className="text-sm">{t("hint")}</p>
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

            {size && image && (
                <svg
                    ref={surface}
                    viewBox={`0 0 ${size.width} ${size.height}`}
                    role="img"
                    aria-label={`${t("preview")} ${number.format(page)}`}
                    className="h-auto w-full max-w-2xl touch-none select-none rounded-xl border border-border bg-white"
                    onPointerDown={(event) => {
                        const at = share(event);
                        if (!at) return;
                        event.currentTarget.setPointerCapture(event.pointerId);
                        setDrag(at);
                    }}
                    onPointerMove={(event) => {
                        const at = share(event);
                        if (drag && at) dragTo(drag, at);
                    }}
                    onPointerUp={() => setDrag(null)}
                    onPointerCancel={() => setDrag(null)}
                    data-tool-surface=""
                >
                    <image href={image} x={0} y={0} width={size.width} height={size.height} />
                    {keep && (
                        <>
                            <path
                                fillRule="evenodd"
                                fill="#000000"
                                fillOpacity={0.5}
                                d={`M0 0H${size.width}V${size.height}H0Z M${keep.x} ${keep.y}h${keep.width}v${keep.height}h${-keep.width}Z`}
                            />
                            <rect
                                x={keep.x}
                                y={keep.y}
                                width={keep.width}
                                height={keep.height}
                                fill="none"
                                stroke="#2563eb"
                                strokeWidth={1.5}
                                data-tool-keep=""
                            />
                        </>
                    )}
                </svg>
            )}

            <fieldset className="flex flex-col gap-3">
                <legend className="mb-1 text-xs font-semibold text-muted">{t("margins")}</legend>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {SIDES.map((side) => (
                        <label
                            key={side}
                            className="flex flex-col gap-1.5 text-xs font-semibold text-muted"
                        >
                            {t(side)}
                            <input
                                type="number"
                                inputMode="decimal"
                                min={0}
                                max={95}
                                step={0.5}
                                value={fields[side]}
                                onChange={(event) => edit(side, event.target.value)}
                                className={FIELD}
                                data-tool-margin={side}
                            />
                        </label>
                    ))}
                </div>
                <Button className="w-fit" onClick={() => setAll(NONE)} disabled={busy}>
                    {t("reset")}
                </Button>
            </fieldset>

            <Segmented<PagesMode>
                legend={t("onPages")}
                value={mode}
                onChange={(value) => {
                    setMode(value);
                    setResult(null);
                }}
                options={[
                    { value: "all", label: t("all") },
                    { value: "current", label: t("current") },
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

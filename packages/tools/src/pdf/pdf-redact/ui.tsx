import { useEffect, useRef, useState, type PointerEvent } from "react";
import { downloadBlob, formatBytes, ObjectUrls } from "@handyweb/core/files";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    ErrorMessage,
    FileDrop,
    Ltr,
    Progress,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import type { PDFDocumentProxy } from "pdfjs-dist";
import { openWithPdfJs } from "../shared/pdfjs";
import { openPdf } from "../shared/pdflib";
import { renderPage } from "../shared/render";
import { burnPage } from "./burn";
import { strings } from "./i18n";
import { MAX_FILE_BYTES, MAX_REDACTIONS, redactedName, redactPdf, type Redaction } from "./logic";

/** The resolution of the page preview. */
const PREVIEW_DPI = 100;
/** A box smaller than this, in points, is a click and not a box. */
const MIN_SIDE = 2;

type Point = [number, number];

function rectOf(page: number, from: Point, to: Point): Redaction {
    return {
        page,
        x: Math.min(from[0], to[0]),
        y: Math.min(from[1], to[1]),
        width: Math.abs(to[0] - from[0]),
        height: Math.abs(to[1] - from[1]),
    };
}

export default function PdfRedact({ locale }: ToolUiProps) {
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
    const [boxes, setBoxes] = useState<Redaction[]>([]);
    const [draft, setDraft] = useState<{ from: Point; to: Point } | null>(null);
    const [reading, setReading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState({ completed: 0, total: 0 });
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
        setBoxes([]);
        setDraft(null);
        setResult(null);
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

    /** The point of a pointer event, in PDF points on the shown page. */
    const point = (event: PointerEvent<SVGSVGElement>): Point | null => {
        const element = surface.current;
        if (!element || !size) return null;
        const box = element.getBoundingClientRect();
        if (box.width === 0 || box.height === 0) return null;
        const x = ((event.clientX - box.left) / box.width) * size.width;
        const y = ((event.clientY - box.top) / box.height) * size.height;
        return [Math.min(Math.max(x, 0), size.width), Math.min(Math.max(y, 0), size.height)];
    };

    const down = (event: PointerEvent<SVGSVGElement>) => {
        const at = point(event);
        if (!at || busy || boxes.length >= MAX_REDACTIONS) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setDraft({ from: at, to: at });
    };

    const move = (event: PointerEvent<SVGSVGElement>) => {
        const at = point(event);
        if (draft && at) setDraft({ ...draft, to: at });
    };

    const up = () => {
        if (!draft) return;
        const box = rectOf(page, draft.from, draft.to);
        if (box.width >= MIN_SIDE && box.height >= MIN_SIDE) {
            setBoxes((current) => [...current, box]);
            setResult(null);
        }
        setDraft(null);
    };

    const apply = async () => {
        const document = pdf.current;
        if (!file || !bytes || !document) return;
        setBusy(true);
        setError(null);
        setResult(null);
        setProgress({ completed: 0, total: new Set(boxes.map((box) => box.page)).size });
        try {
            const output = await redactPdf(
                bytes,
                boxes,
                (pageNumber, pageBoxes) => burnPage(document, pageNumber, pageBoxes),
                (completed, total) => setProgress({ completed, total }),
            );
            setResult({
                blob: new Blob([output as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                name: redactedName(file.name),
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

    const onPage = boxes.filter((box) => box.page === page);

    return (
        <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
                <div className="min-w-0 flex-1 text-sm">
                    <Ltr className="block truncate font-semibold">{file.name}</Ltr>
                    <span className="text-xs text-muted tabular-nums">
                        {number.format(count)} {t("pages")} · {formatBytes(file.size, locale)} ·{" "}
                        {number.format(boxes.length)} {t("boxes")}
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
                    onPointerDown={down}
                    onPointerMove={move}
                    onPointerUp={up}
                    onPointerCancel={() => setDraft(null)}
                    data-tool-surface=""
                >
                    <image href={image} x={0} y={0} width={size.width} height={size.height} />
                    {onPage.map((box) => (
                        <rect
                            key={boxes.indexOf(box)}
                            x={box.x}
                            y={box.y}
                            width={box.width}
                            height={box.height}
                            fill="#000000"
                            fillOpacity={0.85}
                        />
                    ))}
                    {draft && (
                        <rect
                            {...rectOf(page, draft.from, draft.to)}
                            fill="#000000"
                            fillOpacity={0.5}
                        />
                    )}
                </svg>
            )}

            <div className="flex flex-wrap gap-2">
                <Button
                    onClick={() => {
                        setBoxes((current) => current.slice(0, -1));
                        setResult(null);
                    }}
                    disabled={busy || boxes.length === 0}
                    data-tool-undo=""
                >
                    {t("undo")}
                </Button>
                <Button
                    onClick={() => {
                        setBoxes((current) => current.filter((box) => box.page !== page));
                        setResult(null);
                    }}
                    disabled={busy || onPage.length === 0}
                >
                    {t("clearPage")}
                </Button>
            </div>

            <Button
                variant="primary"
                className="w-fit"
                onClick={() => void apply()}
                disabled={busy || boxes.length === 0}
                data-tool-run=""
            >
                {busy ? UI_STRINGS.working[locale] : t("apply")}
            </Button>
            {busy && <Progress value={progress} locale={locale} />}
            {error && <ErrorMessage error={error} locale={locale} />}

            {result && (
                <section
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-bg p-4 text-sm"
                    aria-label={t("result")}
                >
                    <div className="min-w-0">
                        <Ltr className="block truncate font-semibold">{result.name}</Ltr>
                        <span className="text-xs text-muted tabular-nums">
                            {formatBytes(result.blob.size, locale)} · {t("summary")}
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

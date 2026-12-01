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
    addAnnotations,
    annotatedName,
    COLORS,
    MAX_ANNOTATIONS,
    MAX_FILE_BYTES,
    MAX_NOTE,
    MAX_STROKE_POINTS,
    NOTE_SIZE,
    type Annotation,
    type ColorName,
} from "./logic";
import { renderNoteImage } from "./note-image";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";
/** The resolution of the page preview. */
const PREVIEW_DPI = 100;

type Tool = "highlight" | "underline" | "pen" | "note";
type Point = [number, number];
type Draft =
    { type: "highlight" | "underline"; from: Point; to: Point } | { type: "pen"; points: Point[] };

function rectOf(from: Point, to: Point) {
    return {
        x: Math.min(from[0], to[0]),
        y: Math.min(from[1], to[1]),
        width: Math.abs(to[0] - from[0]),
        height: Math.abs(to[1] - from[1]),
    };
}

/** The shape of one mark in the preview. */
function Mark({ mark }: { mark: Annotation }) {
    const color = COLORS[mark.color];
    if (mark.type === "highlight")
        return (
            <rect
                x={mark.x}
                y={mark.y}
                width={mark.width}
                height={mark.height}
                fill={color}
                fillOpacity={0.35}
            />
        );
    if (mark.type === "underline")
        return (
            <line
                x1={mark.x}
                y1={mark.y + mark.height}
                x2={mark.x + mark.width}
                y2={mark.y + mark.height}
                stroke={color}
                strokeWidth={1.2}
            />
        );
    if (mark.type === "pen")
        return (
            <polyline
                points={mark.points.map((point) => point.join(",")).join(" ")}
                fill="none"
                stroke={color}
                strokeWidth={1.8}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        );
    return (
        <text
            x={mark.x}
            y={mark.y + NOTE_SIZE * 0.85}
            fontSize={NOTE_SIZE}
            fill={color}
            direction="ltr"
        >
            {mark.text}
        </text>
    );
}

export default function PdfAnnotate({ locale }: ToolUiProps) {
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
    const [marks, setMarks] = useState<Annotation[]>([]);
    const [tool, setTool] = useState<Tool>("highlight");
    const [color, setColor] = useState<ColorName>("yellow");
    const [noteText, setNoteText] = useState("");
    const [draft, setDraft] = useState<Draft | null>(null);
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
        setMarks([]);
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

    const add = (mark: Annotation) => {
        setMarks((current) => [...current, mark]);
        setResult(null);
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
        if (!at || busy || marks.length >= MAX_ANNOTATIONS) return;
        if (tool === "note") {
            const text = noteText.trim();
            if (text !== "") add({ page, color, type: "note", x: at[0], y: at[1], text });
            return;
        }
        event.currentTarget.setPointerCapture(event.pointerId);
        setDraft(tool === "pen" ? { type: "pen", points: [at] } : { type: tool, from: at, to: at });
    };

    const move = (event: PointerEvent<SVGSVGElement>) => {
        const at = point(event);
        if (!draft || !at) return;
        if (draft.type === "pen") {
            const last = draft.points[draft.points.length - 1] as Point;
            if (
                Math.hypot(at[0] - last[0], at[1] - last[1]) < 1.5 ||
                draft.points.length >= MAX_STROKE_POINTS
            )
                return;
            setDraft({ type: "pen", points: [...draft.points, at] });
        } else {
            setDraft({ ...draft, to: at });
        }
    };

    const up = () => {
        if (!draft) return;
        if (draft.type === "pen") add({ page, color, type: "pen", points: draft.points });
        else {
            const rect = rectOf(draft.from, draft.to);
            // A click without a drag makes no mark.
            if (rect.width >= 2 && (draft.type === "underline" || rect.height >= 2))
                add({ page, color, type: draft.type, ...rect });
        }
        setDraft(null);
    };

    const apply = async () => {
        if (!file || !bytes) return;
        if (marks.length === 0) {
            setError({ code: "invalid-input", message: strings.needMarks });
            return;
        }
        setBusy(true);
        setError(null);
        setResult(null);
        try {
            const output = await addAnnotations(bytes, marks, renderNoteImage);
            setResult({
                blob: new Blob([output as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                name: annotatedName(file.name),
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
                <p className="text-xs text-muted">{t("footnote")}</p>
            </div>
        );

    const onPage = marks.filter((mark) => mark.page === page);
    const lastIndex = marks.length - 1;

    return (
        <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
                <div className="min-w-0 flex-1 text-sm">
                    <Ltr className="block truncate font-semibold">{file.name}</Ltr>
                    <span className="text-xs text-muted tabular-nums">
                        {number.format(count)} {t("pages")} · {formatBytes(file.size, locale)} ·{" "}
                        {number.format(marks.length)} {t("marks")}
                    </span>
                </div>
                <Button onClick={reset} disabled={busy}>
                    {t("another")}
                </Button>
            </div>

            <Segmented<Tool>
                legend={t("tool")}
                value={tool}
                onChange={setTool}
                options={[
                    { value: "highlight", label: t("highlight") },
                    { value: "underline", label: t("underline") },
                    { value: "pen", label: t("pen") },
                    { value: "note", label: t("note") },
                ]}
            />
            <Segmented<ColorName>
                legend={t("color")}
                value={color}
                onChange={setColor}
                options={[
                    { value: "yellow", label: t("yellow") },
                    { value: "red", label: t("red") },
                    { value: "green", label: t("green") },
                    { value: "blue", label: t("blue") },
                ]}
            />
            {tool === "note" && (
                <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
                    {t("noteText")}
                    <input
                        type="text"
                        dir="auto"
                        autoComplete="off"
                        maxLength={MAX_NOTE}
                        value={noteText}
                        onChange={(event) => setNoteText(event.target.value)}
                        className={FIELD}
                        data-tool-text=""
                    />
                    <span className="font-normal">{t("noteHint")}</span>
                </label>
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
                    {onPage.map((mark) => (
                        <Mark key={marks.indexOf(mark)} mark={mark} />
                    ))}
                    {draft?.type === "pen" && (
                        <Mark mark={{ page, color, type: "pen", points: draft.points }} />
                    )}
                    {draft && draft.type !== "pen" && (
                        <Mark
                            mark={{
                                page,
                                color,
                                type: draft.type,
                                ...rectOf(draft.from, draft.to),
                            }}
                        />
                    )}
                </svg>
            )}

            <div className="flex flex-wrap gap-2">
                <Button
                    onClick={() => {
                        setMarks((current) => current.slice(0, -1));
                        setResult(null);
                    }}
                    disabled={busy || lastIndex < 0}
                    data-tool-undo=""
                >
                    {t("undo")}
                </Button>
                <Button
                    onClick={() => {
                        setMarks((current) => current.filter((mark) => mark.page !== page));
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
            <p className="text-xs text-muted">{t("footnote")}</p>
            <input
                type="hidden"
                value={result ? String(result.blob.size) : ""}
                readOnly
                data-tool-output=""
            />
        </div>
    );
}

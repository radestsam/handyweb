import { useId, useState } from "react";
import { downloadBlob, formatBytes } from "@handyweb/core/files";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    ErrorMessage,
    FileDrop,
    Ltr,
    Progress,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { openPdf } from "../shared/pdflib";
import { strings } from "./i18n";
import { renderLabelImage } from "./label-image";
import {
    addPageNumbers,
    labelText,
    MAX_FILE_BYTES,
    numberedName,
    type Digits,
    type Format,
    type Horizontal,
    type NumberingOptions,
    type Vertical,
} from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

type Size = "small" | "medium" | "large";
const SIZES: Record<Size, number> = { small: 9, medium: 11, large: 14 };

export default function PdfPageNumbers({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const ids = { start: useId(), first: useId() };
    const [file, setFile] = useState<File | null>(null);
    const [bytes, setBytes] = useState<Uint8Array | null>(null);
    const [pages, setPages] = useState(0);
    const [vertical, setVertical] = useState<Vertical>("bottom");
    const [horizontal, setHorizontal] = useState<Horizontal>("center");
    const [format, setFormat] = useState<Format>("number");
    const [digits, setDigits] = useState<Digits>(locale === "fa" ? "persian" : "latin");
    const [size, setSize] = useState<Size>("medium");
    const [start, setStart] = useState("1");
    const [first, setFirst] = useState("1");
    const [reading, setReading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState({ completed: 0, total: 0 });
    const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    const reset = () => {
        setFile(null);
        setBytes(null);
        setPages(0);
        setResult(null);
        setError(null);
    };

    const open = async (picked: File) => {
        reset();
        if (picked.size > MAX_FILE_BYTES) {
            setError({ code: "too-large", message: strings.tooLarge });
            return;
        }
        setReading(true);
        try {
            const data = new Uint8Array(await picked.arrayBuffer());
            setPages((await openPdf(data)).getPageCount());
            setFile(picked);
            setBytes(data);
            setFirst("1");
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setReading(false);
        }
    };

    const options = (): NumberingOptions => ({
        vertical,
        horizontal,
        format,
        digits,
        // An empty or broken field becomes NaN, which the check rejects.
        startNumber: start.trim() === "" ? Number.NaN : Number(start),
        firstPage: first.trim() === "" ? Number.NaN : Number(first),
        size: SIZES[size],
        words: { page: strings.wordPage[locale], of: strings.wordOf[locale] },
    });

    const apply = async () => {
        if (!file || !bytes) return;
        setBusy(true);
        setError(null);
        setResult(null);
        setProgress({ completed: 0, total: pages });
        try {
            const output = await addPageNumbers(
                bytes,
                options(),
                renderLabelImage,
                (completed, total) => setProgress({ completed, total }),
            );
            setResult({
                blob: new Blob([output as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                name: numberedName(file.name),
            });
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    const changed =
        <T,>(set: (value: T) => void) =>
        (value: T) => {
            set(value);
            setResult(null);
        };
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    // A sample label for the second numbered page, so the format is visible.
    const sampleOptions = options();
    const sample = labelText({ ...sampleOptions, firstPage: 1, startNumber: 3 }, 0, 10);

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

    return (
        <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
                <div className="min-w-0 flex-1 text-sm">
                    <Ltr className="block truncate font-semibold">{file.name}</Ltr>
                    <span className="text-xs text-muted tabular-nums">
                        {number.format(pages)} {t("pages")} · {formatBytes(file.size, locale)}
                    </span>
                </div>
                <Button onClick={reset} disabled={busy}>
                    {t("another")}
                </Button>
            </div>

            <Segmented<Vertical>
                legend={t("vertical")}
                value={vertical}
                onChange={changed(setVertical)}
                options={[
                    { value: "bottom", label: t("bottom") },
                    { value: "top", label: t("top") },
                ]}
            />
            <Segmented<Horizontal>
                legend={t("horizontal")}
                value={horizontal}
                onChange={changed(setHorizontal)}
                options={[
                    { value: "left", label: t("left") },
                    { value: "center", label: t("center") },
                    { value: "right", label: t("right") },
                ]}
            />
            <Segmented<Format>
                legend={t("format")}
                value={format}
                onChange={changed(setFormat)}
                options={[
                    { value: "number", label: t("formatNumber") },
                    { value: "dashed", label: t("formatDashed") },
                    { value: "of-total", label: t("formatOfTotal") },
                    { value: "words", label: t("formatWords") },
                ]}
            />
            <Segmented<Digits>
                legend={t("digits")}
                value={digits}
                onChange={changed(setDigits)}
                options={[
                    { value: "persian", label: t("persian") },
                    { value: "latin", label: t("latin") },
                ]}
            />
            <Segmented<Size>
                legend={t("size")}
                value={size}
                onChange={changed(setSize)}
                options={[
                    { value: "small", label: t("small") },
                    { value: "medium", label: t("medium") },
                    { value: "large", label: t("large") },
                ]}
            />
            <div className="grid gap-4 sm:grid-cols-2">
                <label
                    htmlFor={ids.start}
                    className="flex flex-col gap-1.5 text-xs font-semibold text-muted"
                >
                    {t("startNumber")}
                    <input
                        id={ids.start}
                        type="number"
                        inputMode="numeric"
                        min={0}
                        step={1}
                        value={start}
                        onChange={(event) => changed(setStart)(event.target.value)}
                        className={FIELD}
                        data-tool-start=""
                    />
                </label>
                <label
                    htmlFor={ids.first}
                    className="flex flex-col gap-1.5 text-xs font-semibold text-muted"
                >
                    {t("firstPage")}
                    <input
                        id={ids.first}
                        type="number"
                        inputMode="numeric"
                        min={1}
                        max={pages}
                        step={1}
                        value={first}
                        onChange={(event) => changed(setFirst)(event.target.value)}
                        className={FIELD}
                        data-tool-first=""
                    />
                </label>
            </div>
            {sample !== null && (
                <p className="text-sm text-muted">
                    {t("sample")}: <span className="font-semibold text-text">{sample}</span>
                </p>
            )}

            <Button
                variant="primary"
                className="w-fit"
                onClick={() => void apply()}
                disabled={busy}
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

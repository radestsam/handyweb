import { useId, useRef, useState } from "react";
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
import { strings } from "./i18n";
import {
    buildPdf,
    checkText,
    MAX_CHARS,
    MAX_FILE_BYTES,
    pageSetup,
    pdfName,
    type FontSize,
    type PageSize,
} from "./logic";
import { renderPages } from "./render";

const AREA =
    "min-h-48 w-full rounded-xl border border-border bg-surface-2/60 p-3 text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function TextToPdf({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const areaId = useId();
    const source = useRef<string | null>(null);
    const [text, setText] = useState("");
    const [size, setSize] = useState<PageSize>("a4");
    const [font, setFont] = useState<FontSize>("medium");
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState({ completed: 0, total: 0 });
    const [result, setResult] = useState<{ blob: Blob; name: string; pages: number } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);
    const [loaded, setLoaded] = useState<string | null>(null);

    const take = async (file: File) => {
        setError(null);
        setResult(null);
        if (file.size > MAX_FILE_BYTES) {
            setError({ code: "too-large", message: strings.tooLarge });
            return;
        }
        try {
            setText((await file.text()).slice(0, MAX_CHARS + 1));
            source.current = file.name;
            setLoaded(file.name);
        } catch (caught) {
            setError(toToolError(caught));
        }
    };

    const apply = async () => {
        setBusy(true);
        setError(null);
        setResult(null);
        setProgress({ completed: 0, total: 0 });
        try {
            checkText(text);
            const setup = pageSetup(size, font);
            const pages = await renderPages(text, setup, (completed, total) =>
                setProgress({ completed, total }),
            );
            const output = await buildPdf(pages, setup);
            setResult({
                blob: new Blob([output as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                name: pdfName(source.current),
                pages: pages.length,
            });
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    return (
        <div className="flex flex-col gap-5">
            <label
                htmlFor={areaId}
                className="flex flex-col gap-1.5 text-xs font-semibold text-muted"
            >
                {t("text")}
                <textarea
                    id={areaId}
                    dir="auto"
                    value={text}
                    placeholder={t("placeholder")}
                    onChange={(event) => {
                        setText(event.target.value);
                        setResult(null);
                    }}
                    className={AREA}
                    data-tool-text=""
                />
                <span className="font-normal tabular-nums">
                    {number.format(text.length)} / {number.format(MAX_CHARS)} {t("chars")}
                </span>
            </label>
            <div className="flex flex-col gap-2">
                <FileDrop
                    locale={locale}
                    accept="text/plain,.txt"
                    hint={t("orFile")}
                    onFile={(file) => void take(file)}
                />
                {loaded && (
                    <p className="text-xs text-muted">
                        {t("fileLoaded")}: <Ltr>{loaded}</Ltr>
                    </p>
                )}
            </div>
            <Segmented<PageSize>
                legend={t("pageSize")}
                value={size}
                onChange={(value) => {
                    setSize(value);
                    setResult(null);
                }}
                options={[
                    { value: "a4", label: t("a4") },
                    { value: "letter", label: t("letter") },
                ]}
            />
            <Segmented<FontSize>
                legend={t("fontSize")}
                value={font}
                onChange={(value) => {
                    setFont(value);
                    setResult(null);
                }}
                options={[
                    { value: "small", label: t("small") },
                    { value: "medium", label: t("medium") },
                    { value: "large", label: t("large") },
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
            {busy && progress.total > 0 && <Progress value={progress} locale={locale} />}
            {error && <ErrorMessage error={error} locale={locale} />}

            {result && (
                <section
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-bg p-4 text-sm"
                    aria-label={t("result")}
                >
                    <div className="min-w-0">
                        <Ltr className="block truncate font-semibold">{result.name}</Ltr>
                        <span className="text-xs text-muted tabular-nums">
                            {number.format(result.pages)} {t("pages")} ·{" "}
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

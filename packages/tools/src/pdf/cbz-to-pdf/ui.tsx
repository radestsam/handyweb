import { useState } from "react";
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
import type { PdfImage } from "../images-to-pdf/logic";
import { prepareImage } from "../images-to-pdf/prepare";
import { strings } from "./i18n";
import {
    comicPdfName,
    comicToPdf,
    MAX_FILE_BYTES,
    readComic,
    type ComicPage,
    type Margin,
    type PageSize,
} from "./logic";

export default function CbzToPdf({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [file, setFile] = useState<File | null>(null);
    const [pages, setPages] = useState<ComicPage[] | null>(null);
    const [size, setSize] = useState<PageSize>("fit");
    const [margin, setMargin] = useState<Margin>("none");
    const [reading, setReading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState({ completed: 0, total: 0 });
    const [skipped, setSkipped] = useState(0);
    const [result, setResult] = useState<{ blob: Blob; name: string; pages: number } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    const reset = () => {
        setFile(null);
        setPages(null);
        setResult(null);
        setSkipped(0);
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
            const list = await readComic(new Uint8Array(await picked.arrayBuffer()));
            setPages(list);
            setFile(picked);
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setReading(false);
        }
    };

    const apply = async () => {
        if (!file || !pages) return;
        setBusy(true);
        setError(null);
        setResult(null);
        setSkipped(0);
        setProgress({ completed: 0, total: pages.length });
        try {
            const images: PdfImage[] = [];
            let bad = 0;
            for (const [index, page] of pages.entries()) {
                try {
                    images.push(await prepareImage(new File([page.bytes as BlobPart], page.name)));
                } catch {
                    bad++;
                }
                setProgress({ completed: index + 1, total: pages.length });
            }
            setSkipped(bad);
            const pdf = await comicToPdf(images, size, margin);
            setResult({
                blob: new Blob([pdf.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                name: comicPdfName(file.name),
                pages: pdf.pages,
            });
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    if (!file || !pages)
        return (
            <div className="flex flex-col gap-5">
                {reading ? (
                    <p className="text-sm text-muted">{t("reading")}</p>
                ) : (
                    <FileDrop
                        locale={locale}
                        accept=".cbz,.cbr,.zip,.rar,application/vnd.comicbook+zip,application/vnd.comicbook-rar,application/zip,application/vnd.rar,application/x-rar-compressed"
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
                        {number.format(pages.length)} {t("pages")} ·{" "}
                        {formatBytes(file.size, locale)}
                    </span>
                </div>
                <Button onClick={reset} disabled={busy}>
                    {t("another")}
                </Button>
            </div>
            <Segmented<PageSize>
                legend={t("pageSize")}
                value={size}
                onChange={(value) => {
                    setSize(value);
                    setResult(null);
                }}
                options={[
                    { value: "fit", label: t("fit") },
                    { value: "a4", label: t("a4") },
                    { value: "letter", label: t("letter") },
                ]}
            />
            <Segmented<Margin>
                legend={t("margin")}
                value={margin}
                onChange={(value) => {
                    setMargin(value);
                    setResult(null);
                }}
                options={[
                    { value: "none", label: t("none") },
                    { value: "small", label: t("small") },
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
            {busy && <Progress value={progress} locale={locale} />}
            {error && <ErrorMessage error={error} locale={locale} />}
            {skipped > 0 && (
                <p className="text-sm text-muted tabular-nums">
                    {number.format(skipped)} {t("skipped")}
                </p>
            )}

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

import { useEffect, useRef, useState } from "react";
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
import { extractPage } from "../pdf-text/extract";
import { strings } from "./i18n";
import {
    comparePages,
    MAX_FILE_BYTES,
    MAX_PAGES,
    percentDifferent,
    summarize,
    type PageDiff,
} from "./logic";
import { comparePictures } from "./pixels";

interface Slot {
    file: File;
    pdf: PDFDocumentProxy;
}

const STATUS = {
    same: "statusSame",
    changed: "statusChanged",
    "only-a": "statusOnlyA",
    "only-b": "statusOnlyB",
} as const;

export default function PdfCompare({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const urls = useRef(new ObjectUrls());
    const run = useRef(0);
    const slots = useRef<{ a: Slot | null; b: Slot | null }>({ a: null, b: null });
    const [names, setNames] = useState<{
        a: { file: File; pages: number } | null;
        b: { file: File; pages: number } | null;
    }>({ a: null, b: null });
    const [reading, setReading] = useState<"a" | "b" | null>(null);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState({ completed: 0, total: 0 });
    const [pages, setPages] = useState<PageDiff[] | null>(null);
    const [selected, setSelected] = useState<number | null>(null);
    const [picture, setPicture] = useState<{
        page: number;
        url: string;
        blob: Blob;
        percent: number;
    } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    const closeSlot = (side: "a" | "b") => {
        const slot = slots.current[side];
        slots.current[side] = null;
        if (slot) void slot.pdf.loadingTask.destroy();
    };

    useEffect(() => {
        const store = urls.current;
        const counter = run;
        return () => {
            counter.current++;
            store.revokeAll();
            closeSlot("a");
            closeSlot("b");
        };
    }, []);

    const clearResult = () => {
        run.current++;
        urls.current.revokeAll();
        setPages(null);
        setSelected(null);
        setPicture(null);
        setError(null);
    };

    const reset = () => {
        clearResult();
        closeSlot("a");
        closeSlot("b");
        setNames({ a: null, b: null });
    };

    const take = async (side: "a" | "b", picked: File) => {
        clearResult();
        closeSlot(side);
        setNames((current) => ({ ...current, [side]: null }));
        if (picked.size > MAX_FILE_BYTES) {
            setError({ code: "too-large", message: strings.tooLarge });
            return;
        }
        setReading(side);
        try {
            const data = new Uint8Array(await picked.arrayBuffer());
            await openPdf(data);
            const pdf = await openWithPdfJs(data);
            if (pdf.numPages > MAX_PAGES) {
                void pdf.loadingTask.destroy();
                setError({ code: "too-large", message: strings.tooManyPages });
                return;
            }
            slots.current[side] = { file: picked, pdf };
            setNames((current) => ({
                ...current,
                [side]: { file: picked, pages: pdf.numPages },
            }));
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setReading(null);
        }
    };

    const compare = async () => {
        const { a, b } = slots.current;
        if (!a || !b) return;
        clearResult();
        const id = run.current;
        setBusy(true);
        try {
            const total = a.pdf.numPages + b.pdf.numPages;
            setProgress({ completed: 0, total });
            const texts: string[][] = [[], []];
            let done = 0;
            for (const [index, slot] of [a, b].entries())
                for (let number = 1; number <= slot.pdf.numPages; number++) {
                    if (run.current !== id) return;
                    (texts[index] as string[]).push(await extractPage(slot.pdf, number));
                    setProgress({ completed: ++done, total });
                }
            const result = comparePages(texts[0] as string[], texts[1] as string[]);
            setPages(result);
            setSelected(result.find((page) => page.status !== "same")?.page ?? null);
        } catch (caught) {
            if (run.current === id) setError(toToolError(caught));
        } finally {
            if (run.current === id) setBusy(false);
        }
    };

    const showPicture = async (page: number) => {
        const { a, b } = slots.current;
        if (!a || !b || page > a.pdf.numPages || page > b.pdf.numPages) return;
        const id = run.current;
        setBusy(true);
        setProgress({ completed: 0, total: 0 });
        try {
            const made = await comparePictures(a.pdf, b.pdf, page);
            if (run.current !== id) return;
            const url = urls.current.create(made.png);
            setPicture({ page, url, blob: made.png, percent: percentDifferent(made.diff) });
        } catch (caught) {
            if (run.current === id) setError(toToolError(caught));
        } finally {
            if (run.current === id) setBusy(false);
        }
    };

    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");
    const totals = pages ? summarize(pages) : null;
    const detail = pages?.find((page) => page.page === selected) ?? null;
    const both = names.a && names.b;

    const slot = (side: "a" | "b") => {
        const entry = names[side];
        if (entry)
            return (
                <div className="rounded-2xl border border-border bg-surface-2/60 p-3 text-sm">
                    <span className="text-xs font-semibold text-muted">
                        {t(side === "a" ? "fileA" : "fileB")}
                    </span>
                    <Ltr className="block truncate font-semibold">{entry.file.name}</Ltr>
                    <span className="text-xs text-muted tabular-nums">
                        {number.format(entry.pages)} {t("pages")} ·{" "}
                        {formatBytes(entry.file.size, locale)}
                    </span>
                </div>
            );
        if (reading === side) return <p className="text-sm text-muted">{t("reading")}</p>;
        return (
            <FileDrop
                locale={locale}
                accept="application/pdf,.pdf"
                hint={t(side === "a" ? "fileA" : "fileB")}
                onFile={(picked) => void take(side, picked)}
            />
        );
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-4 sm:grid-cols-2">
                {slot("a")}
                {slot("b")}
            </div>
            {error && <ErrorMessage error={error} locale={locale} />}

            {both && (
                <div className="flex flex-wrap gap-2">
                    <Button
                        variant="primary"
                        onClick={() => void compare()}
                        disabled={busy}
                        data-tool-run=""
                    >
                        {busy && !picture ? UI_STRINGS.working[locale] : t("compare")}
                    </Button>
                    <Button onClick={reset} disabled={busy}>
                        {t("another")}
                    </Button>
                </div>
            )}
            {busy && progress.total > 0 && <Progress value={progress} locale={locale} />}

            {pages && totals && (
                <section
                    className="flex flex-col gap-4"
                    aria-label={t("summary")}
                    data-tool-result=""
                >
                    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm tabular-nums">
                        <li>
                            {number.format(totals.same)} {t("same")}
                        </li>
                        <li>
                            {number.format(totals.changed)} {t("changed")}
                        </li>
                        {totals.onlyA > 0 && (
                            <li>
                                {number.format(totals.onlyA)} {t("onlyA")}
                            </li>
                        )}
                        {totals.onlyB > 0 && (
                            <li>
                                {number.format(totals.onlyB)} {t("onlyB")}
                            </li>
                        )}
                    </ul>
                    {totals.changed + totals.onlyA + totals.onlyB === 0 && (
                        <p className="text-sm">{t("allSame")}</p>
                    )}
                    <div className="flex flex-wrap gap-2">
                        {pages.map((page) => (
                            <button
                                key={page.page}
                                type="button"
                                aria-pressed={selected === page.page}
                                onClick={() => {
                                    setSelected(page.page);
                                    setPicture(null);
                                }}
                                className={`min-h-11 min-w-11 rounded-xl border px-3 text-sm tabular-nums ${
                                    selected === page.page
                                        ? "border-primary bg-primary/10 font-semibold"
                                        : "border-border bg-surface-2/60"
                                } ${page.status === "same" ? "text-muted" : "text-text"}`}
                            >
                                {number.format(page.page)}
                                <span className="sr-only"> ({t(STATUS[page.status])})</span>
                                {page.status !== "same" && <span aria-hidden="true"> •</span>}
                            </button>
                        ))}
                    </div>

                    {detail && (
                        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-bg p-4 text-sm">
                            <h3 className="font-semibold">
                                {t("page")} {number.format(detail.page)}: {t(STATUS[detail.status])}
                            </h3>
                            {detail.parts.length === 0 && detail.status !== "same" && (
                                <p className="text-muted">{t("noText")}</p>
                            )}
                            {detail.parts.map((part, index) => (
                                <div
                                    key={index}
                                    className={`rounded-lg border-s-4 px-3 py-2 ${
                                        part.kind === "removed"
                                            ? "border-red-600 bg-red-500/10"
                                            : "border-green-600 bg-green-500/10"
                                    }`}
                                >
                                    <span className="text-xs font-semibold text-muted">
                                        {t(part.kind)}
                                    </span>
                                    <p dir="auto" className="whitespace-pre-wrap break-words">
                                        {part.text}
                                    </p>
                                </div>
                            ))}
                            {detail.truncated && (
                                <p className="text-xs text-muted">{t("truncated")}</p>
                            )}
                            {detail.status !== "only-a" && detail.status !== "only-b" && (
                                <div className="flex flex-col gap-3">
                                    <Button
                                        onClick={() => void showPicture(detail.page)}
                                        disabled={busy}
                                        className="w-fit"
                                        data-tool-picture=""
                                    >
                                        {t("showPictures")}
                                    </Button>
                                    {picture && picture.page === detail.page && (
                                        <figure className="flex flex-col gap-2">
                                            <img
                                                src={picture.url}
                                                alt={`${t("diffImage")} ${number.format(picture.page)}`}
                                                className="h-auto w-full max-w-xl rounded-xl border border-border"
                                            />
                                            <figcaption className="text-xs text-muted">
                                                <span className="tabular-nums" data-tool-percent="">
                                                    {number.format(picture.percent)}%
                                                </span>{" "}
                                                {t("differ")}. {t("legend")}
                                            </figcaption>
                                            <Button
                                                className="w-fit"
                                                onClick={() =>
                                                    downloadBlob(
                                                        picture.blob,
                                                        `compare-page-${picture.page}.png`,
                                                    )
                                                }
                                            >
                                                {t("download")}
                                            </Button>
                                        </figure>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </section>
            )}
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

import { useEffect, useMemo, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Button,
    Checkbox,
    CopyButton,
    ErrorMessage,
    FileDrop,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { runInWorker, type WorkerLike } from "@handyweb/core/worker";
import { strings } from "./i18n";
import {
    deleteColumn,
    deleteRow,
    insertColumn,
    insertRow,
    readTable,
    setCell,
    sortByColumn,
    width,
    writeTable,
    type Delimiter,
    type ParseInput,
    type ParsedTable,
    type Table,
} from "./logic";

/** Inputs larger than this are read in a worker. */
const WORKER_THRESHOLD = 1_000_000;
const PAGE_SIZE = 100;

const createWorker = (): WorkerLike =>
    new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

type DelimiterChoice = Delimiter | "auto";

const DELIMITER_LABELS: Record<Delimiter, { fa: string; en: string }> = {
    ",": { fa: "ویرگول (,)", en: "Comma (,)" },
    ";": { fa: "نقطه‌ویرگول (;)", en: "Semicolon (;)" },
    "\t": { fa: "تب", en: "Tab" },
};

/** A, B, …, Z, AA, AB, … like a spreadsheet. */
function columnName(index: number): string {
    let name = "";
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
        name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
    }
    return name;
}

const ICON_BUTTON =
    "grid size-8 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-text";

export default function CsvEditor({ locale }: ToolUiProps) {
    const [text, setText] = useState("");
    const [inDelimiter, setInDelimiter] = useState<DelimiterChoice>("auto");
    const [outDelimiter, setOutDelimiter] = useState<Delimiter | "same">("same");
    const [header, setHeader] = useState(true);
    const [asyncLoaded, setAsyncLoaded] = useState<ToolResult<ParsedTable> | null>(null);
    const [busy, setBusy] = useState(false);
    const [rows, setRows] = useState<Table>([]);
    const [source, setSource] = useState<ToolResult<ParsedTable> | null>(null);
    const [page, setPage] = useState(0);
    const t = (key: keyof typeof strings) => strings[key][locale];
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const large = text.length > WORKER_THRESHOLD;
    const syncLoaded = useMemo((): ToolResult<ParsedTable> | null => {
        if (text.trim() === "" || large) return null;
        try {
            return { ok: true, value: readTable({ text, delimiter: inDelimiter }) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [text, inDelimiter, large]);

    useEffect(() => {
        if (!large) return;
        const controller = new AbortController();
        void (async () => {
            setBusy(true);
            const result = await runInWorker<ParseInput, ParsedTable>(
                createWorker,
                { text, delimiter: inDelimiter },
                { signal: controller.signal, timeoutMs: 60_000 },
            );
            if (controller.signal.aborted) return;
            setAsyncLoaded(result);
            setBusy(false);
        })();
        return () => controller.abort();
    }, [text, inDelimiter, large]);

    const loaded = large ? (busy ? null : asyncLoaded) : syncLoaded;
    // A new table replaces the edited one.
    if (loaded !== source) {
        setSource(loaded);
        setRows(loaded?.ok ? loaded.value.rows : []);
        setPage(0);
    }

    const delimiter: Delimiter =
        outDelimiter === "same" ? (loaded?.ok ? loaded.value.delimiter : ",") : outDelimiter;
    const output = useMemo(
        () => (rows.length ? writeTable(rows, delimiter) : ""),
        [rows, delimiter],
    );

    const columns = width(rows);
    const firstBody = header ? 1 : 0;
    const bodyCount = Math.max(rows.length - firstBody, 0);
    const pages = Math.max(Math.ceil(bodyCount / PAGE_SIZE), 1);
    const current = Math.min(page, pages - 1);
    const start = firstBody + current * PAGE_SIZE;
    const visible = rows.slice(start, start + PAGE_SIZE);

    const cellClass =
        "w-full min-w-24 bg-transparent px-2 py-1.5 text-sm text-text outline-none focus-visible:bg-surface-2 focus-visible:shadow-[inset_0_0_0_2px_var(--hw-focus)]";

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 lg:grid-cols-[2fr_1fr]">
                <Pane
                    label={t("source")}
                    locale={locale}
                    code
                    value={text.length > WORKER_THRESHOLD ? "" : text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder={
                        text.length > WORKER_THRESHOLD ? t("largeLoaded") : t("placeholder")
                    }
                    className="min-h-40"
                    actions={
                        <>
                            <PasteButton locale={locale} onPaste={setText} />
                            <PaneAction
                                icon="clear"
                                label={UI_STRINGS.clear[locale]}
                                onClick={() => setText("")}
                                disabled={text === ""}
                            />
                        </>
                    }
                    data-tool-input=""
                />
                <FileDrop
                    locale={locale}
                    accept=".csv,.tsv,.txt,text/csv,text/tab-separated-values,text/plain"
                    hint={t("fileHint")}
                    onFile={(file) => void file.text().then(setText)}
                />
            </div>

            <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
                <Segmented<DelimiterChoice>
                    legend={t("inDelimiter")}
                    value={inDelimiter}
                    onChange={setInDelimiter}
                    options={[
                        { value: "auto", label: t("auto") },
                        ...([",", ";", "\t"] as const).map((value) => ({
                            value,
                            label: DELIMITER_LABELS[value][locale],
                        })),
                    ]}
                />
                <div className="pb-1">
                    <Checkbox label={t("header")} checked={header} onChange={setHeader} />
                </div>
            </div>

            {busy && <p className="text-sm text-muted">{UI_STRINGS.working[locale]}</p>}
            {loaded && !loaded.ok && <ErrorMessage error={loaded.error} locale={locale} />}

            {loaded?.ok && (
                <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-2">
                        <h2 className="text-xs font-semibold text-muted">
                            {t("table")} ({number.format(bodyCount)} {t("rows")} ×{" "}
                            {number.format(columns)} {t("columns")})
                        </h2>
                        <div className="flex flex-wrap gap-1">
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                onClick={() => {
                                    setRows(insertRow(rows, rows.length));
                                    setPage(Math.floor(bodyCount / PAGE_SIZE));
                                }}
                            >
                                + {t("addRow")}
                            </Button>
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                onClick={() => setRows(insertColumn(rows, columns))}
                            >
                                + {t("addColumn")}
                            </Button>
                        </div>
                    </div>
                    <div className="max-h-[36rem] overflow-auto">
                        <table className="w-full border-collapse text-sm" data-tool-table="">
                            <thead className="sticky top-0 z-10 bg-surface">
                                <tr>
                                    <th scope="col" className="w-12 border-b border-border px-2">
                                        <span className="sr-only">{t("rowNumber")}</span>
                                    </th>
                                    {Array.from({ length: columns }, (_, c) => (
                                        <th
                                            key={c}
                                            scope="col"
                                            className="border-b border-s border-border px-1 py-1 text-start font-normal"
                                        >
                                            <div className="flex items-center gap-0.5">
                                                <span className="px-1 font-mono text-xs text-muted">
                                                    {columnName(c)}
                                                </span>
                                                <button
                                                    type="button"
                                                    className={ICON_BUTTON}
                                                    aria-label={`${t("sortAsc")}: ${columnName(c)}`}
                                                    title={t("sortAsc")}
                                                    onClick={() =>
                                                        setRows(
                                                            sortByColumn(rows, c, "asc", header),
                                                        )
                                                    }
                                                >
                                                    ↑
                                                </button>
                                                <button
                                                    type="button"
                                                    className={ICON_BUTTON}
                                                    aria-label={`${t("sortDesc")}: ${columnName(c)}`}
                                                    title={t("sortDesc")}
                                                    onClick={() =>
                                                        setRows(
                                                            sortByColumn(rows, c, "desc", header),
                                                        )
                                                    }
                                                >
                                                    ↓
                                                </button>
                                                <button
                                                    type="button"
                                                    className={ICON_BUTTON}
                                                    aria-label={`${t("deleteColumn")}: ${columnName(c)}`}
                                                    title={t("deleteColumn")}
                                                    onClick={() => setRows(deleteColumn(rows, c))}
                                                >
                                                    ×
                                                </button>
                                            </div>
                                            {header && rows[0] && (
                                                <input
                                                    dir="auto"
                                                    value={rows[0][c] ?? ""}
                                                    aria-label={`${t("columnName")} ${columnName(c)}`}
                                                    onChange={(event) =>
                                                        setRows(
                                                            setCell(rows, 0, c, event.target.value),
                                                        )
                                                    }
                                                    className={`${cellClass} font-semibold`}
                                                />
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {visible.map((cells, i) => {
                                    const r = start + i;
                                    const label = r - firstBody + 1;
                                    return (
                                        <tr key={r} className="border-b border-border/50">
                                            <th
                                                scope="row"
                                                className="whitespace-nowrap px-1 text-xs font-normal text-muted"
                                            >
                                                <div className="flex items-center gap-0.5">
                                                    <button
                                                        type="button"
                                                        className={ICON_BUTTON}
                                                        aria-label={`${t("deleteRow")} ${label}`}
                                                        title={t("deleteRow")}
                                                        onClick={() => setRows(deleteRow(rows, r))}
                                                    >
                                                        ×
                                                    </button>
                                                    {number.format(label)}
                                                </div>
                                            </th>
                                            {cells.map((cell, c) => (
                                                <td
                                                    key={c}
                                                    className="border-s border-border/50 p-0"
                                                >
                                                    <input
                                                        dir="auto"
                                                        value={cell}
                                                        aria-label={`${columnName(c)}${label}`}
                                                        onChange={(event) =>
                                                            setRows(
                                                                setCell(
                                                                    rows,
                                                                    r,
                                                                    c,
                                                                    event.target.value,
                                                                ),
                                                            )
                                                        }
                                                        className={cellClass}
                                                    />
                                                </td>
                                            ))}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                    {pages > 1 && (
                        <nav
                            aria-label={t("pages")}
                            className="flex items-center justify-center gap-2 border-t border-border/70 px-4 py-2 text-sm"
                        >
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                disabled={current === 0}
                                onClick={() => setPage(current - 1)}
                            >
                                {t("previous")}
                            </Button>
                            <span className="tabular-nums text-muted">
                                {number.format(current + 1)} / {number.format(pages)}
                            </span>
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                disabled={current === pages - 1}
                                onClick={() => setPage(current + 1)}
                            >
                                {t("next")}
                            </Button>
                        </nav>
                    )}
                </section>
            )}

            {loaded?.ok && (
                <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
                    <Segmented<Delimiter | "same">
                        legend={t("outDelimiter")}
                        value={outDelimiter}
                        onChange={setOutDelimiter}
                        options={[
                            { value: "same", label: t("same") },
                            ...([",", ";", "\t"] as const).map((value) => ({
                                value,
                                label: DELIMITER_LABELS[value][locale],
                            })),
                        ]}
                    />
                    <div className="flex gap-2">
                        <CopyButton text={output} locale={locale} />
                        <Button
                            variant="primary"
                            disabled={output === ""}
                            onClick={() =>
                                downloadBlob(
                                    new Blob(["\uFEFF", output], {
                                        type: "text/csv;charset=utf-8",
                                    }),
                                    delimiter === "\t" ? "table.tsv" : "table.csv",
                                )
                            }
                        >
                            {UI_STRINGS.download[locale]}
                        </Button>
                    </div>
                </div>
            )}
            <p className="text-xs text-muted">{t("note")}</p>
            <input type="hidden" value={output} readOnly data-tool-output="" />
        </div>
    );
}

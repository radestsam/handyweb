import { useEffect, useId, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    CopyButton,
    ErrorMessage,
    Pane,
    PaneAction,
    PasteButton,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { runInWorker, type WorkerLike } from "@handyweb/core/worker";
import { detectDelimiter, parseCsv } from "../json-csv/logic";
import { aggregateLabels, strings } from "./i18n";
import {
    AGGREGATES,
    pivot,
    pivotToCsv,
    readCsvTable,
    type Aggregate,
    type PivotInput,
    type PivotSpec,
    type PivotTable,
} from "./logic";

const WORKER_THRESHOLD = 1_000_000;
const SHOWN_ROWS = 500;

const createWorker = (): WorkerLike =>
    new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function headerOf(text: string): string[] {
    const end = text.search(/\r?\n/);
    const first = end < 0 ? text : text.slice(0, end);
    return (parseCsv(first, detectDelimiter(first))[0] ?? []).map(
        (cell, i) => cell.trim() || `Column ${i + 1}`,
    );
}

export default function PivotTableTool({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [input, setInput] = useState("");
    const [spec, setSpec] = useState<PivotSpec>({
        rowField: 0,
        columnField: -1,
        valueField: -1,
        aggregate: "count",
    });
    const [asyncResult, setAsyncResult] = useState<ToolResult<PivotTable> | null>(null);
    const [busy, setBusy] = useState(false);
    const rowId = useId();
    const columnId = useId();
    const valueId = useId();
    const aggregateId = useId();
    const header = useMemo(() => (input.trim() ? headerOf(input) : []), [input]);
    const large = input.length > WORKER_THRESHOLD;
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en", {
        maximumFractionDigits: 2,
    });

    const syncResult = useMemo((): ToolResult<PivotTable> | null => {
        if (input.trim() === "" || large) return null;
        try {
            return { ok: true, value: pivot(readCsvTable(input), spec) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [input, spec, large]);

    useEffect(() => {
        if (!large) return;
        const controller = new AbortController();
        void (async () => {
            setBusy(true);
            const result = await runInWorker<PivotInput, PivotTable>(
                createWorker,
                { text: input, spec },
                {
                    signal: controller.signal,
                    timeoutMs: 60_000,
                },
            );
            if (controller.signal.aborted) return;
            setAsyncResult(result);
            setBusy(false);
        })();
        return () => controller.abort();
    }, [input, spec, large]);

    const result = large ? (busy ? null : asyncResult) : syncResult;
    const table = result?.ok ? result.value : null;
    const rowName = header[spec.rowField] ?? "";
    const csv = table ? pivotToCsv(table, rowName, t("total")) : "";
    const show = (value: number | null) => (value === null ? "" : number.format(value));
    const select = (
        id: string,
        label: string,
        value: number,
        onChange: (value: number) => void,
        none: boolean,
    ) => (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-xs font-semibold text-muted">
                {label}
            </label>
            <select
                id={id}
                value={value}
                onChange={(event) => onChange(Number(event.target.value))}
                className={FIELD}
            >
                {none && <option value={-1}>{t("none")}</option>}
                {header.map((name, index) => (
                    <option key={index} value={index}>
                        {name}
                    </option>
                ))}
            </select>
        </div>
    );

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={`${UI_STRINGS.input[locale]}: CSV`}
                locale={locale}
                code
                value={large ? "" : input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={large ? t("largeLoaded") : "city,product,amount"}
                className="min-h-40"
                actions={
                    <>
                        <PasteButton locale={locale} onPaste={setInput} />
                        <PaneAction
                            icon="clear"
                            label={UI_STRINGS.clear[locale]}
                            onClick={() => setInput("")}
                            disabled={input === ""}
                        />
                    </>
                }
                data-tool-input=""
            />
            {header.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-4">
                    {select(
                        rowId,
                        t("rows"),
                        spec.rowField,
                        (rowField) => setSpec({ ...spec, rowField }),
                        false,
                    )}
                    {select(
                        columnId,
                        t("columns"),
                        spec.columnField,
                        (columnField) => setSpec({ ...spec, columnField }),
                        true,
                    )}
                    {select(
                        valueId,
                        t("values"),
                        spec.valueField,
                        (valueField) => setSpec({ ...spec, valueField }),
                        true,
                    )}
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={aggregateId} className="text-xs font-semibold text-muted">
                            {t("aggregate")}
                        </label>
                        <select
                            id={aggregateId}
                            value={spec.aggregate}
                            onChange={(event) =>
                                setSpec({ ...spec, aggregate: event.target.value as Aggregate })
                            }
                            className={FIELD}
                        >
                            {AGGREGATES.map((aggregate) => (
                                <option
                                    key={aggregate}
                                    value={aggregate}
                                    disabled={aggregate !== "count" && spec.valueField < 0}
                                >
                                    {aggregateLabels[aggregate][locale]}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>
            )}
            {busy && <p className="text-sm text-muted">{UI_STRINGS.working[locale]}</p>}
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {table && (
                <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                    <div className="flex items-center justify-between gap-2 border-b border-border/70 ps-4 pe-1.5 py-1">
                        <h2 className="text-xs font-semibold text-muted">
                            {t("result")}
                            {table.skipped > 0 &&
                                ` · ${t("skipped")}: ${number.format(table.skipped)}`}
                        </h2>
                        <CopyButton text={csv} locale={locale} compact />
                    </div>
                    <div className="max-h-[32rem] overflow-auto">
                        <table className="w-full border-collapse text-sm tabular-nums">
                            <thead className="sticky top-0 bg-surface">
                                <tr>
                                    <th
                                        scope="col"
                                        className="border-b border-border px-3 py-2 text-start font-semibold"
                                    >
                                        <bdi>{rowName}</bdi>
                                    </th>
                                    {table.columnKeys.map((key) => (
                                        <th
                                            key={key}
                                            scope="col"
                                            className="border-b border-border px-3 py-2 text-end font-semibold"
                                        >
                                            <bdi>
                                                {key || aggregateLabels[spec.aggregate][locale]}
                                            </bdi>
                                        </th>
                                    ))}
                                    {table.columnKeys.length > 1 && (
                                        <th
                                            scope="col"
                                            className="border-b border-border px-3 py-2 text-end font-semibold"
                                        >
                                            {t("total")}
                                        </th>
                                    )}
                                </tr>
                            </thead>
                            <tbody>
                                {table.rowKeys.slice(0, SHOWN_ROWS).map((key, r) => (
                                    <tr key={key} className="border-b border-border/40">
                                        <th
                                            scope="row"
                                            className="px-3 py-1.5 text-start font-normal"
                                        >
                                            <bdi>{key}</bdi>
                                        </th>
                                        {(table.cells[r] ?? []).map((value, c) => (
                                            <td key={c} className="px-3 py-1.5 text-end">
                                                {show(value)}
                                            </td>
                                        ))}
                                        {table.columnKeys.length > 1 && (
                                            <td className="px-3 py-1.5 text-end font-semibold">
                                                {show(table.rowTotals[r] ?? null)}
                                            </td>
                                        )}
                                    </tr>
                                ))}
                                {table.rowKeys.length > 1 && (
                                    <tr className="font-semibold">
                                        <th scope="row" className="px-3 py-1.5 text-start">
                                            {t("total")}
                                        </th>
                                        {table.columnTotals.map((value, c) => (
                                            <td key={c} className="px-3 py-1.5 text-end">
                                                {show(value)}
                                            </td>
                                        ))}
                                        {table.columnKeys.length > 1 && (
                                            <td className="px-3 py-1.5 text-end">
                                                {show(table.grandTotal)}
                                            </td>
                                        )}
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
            <input type="hidden" readOnly value={csv} data-tool-output="" />
        </div>
    );
}

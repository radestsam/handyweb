import { useEffect, useId, useMemo, useState } from "react";
import { downloadBlob, safeFileName } from "@handyweb/core/files";
import { toToolError, type ToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Button,
    Checkbox,
    CopyButton,
    ErrorMessage,
    FileDrop,
    Pane,
    Segmented,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { runInWorker, type WorkerLike } from "@handyweb/core/worker";
import { strings } from "./i18n";
import { csvToXlsx, sheetToCsv, type Workbook, type XlsxOutput } from "./logic";
import type { WorkerInput, WorkerOutput } from "./worker";

type Mode = "to-xlsx" | "to-csv";
type DelimiterChoice = "auto" | "," | ";" | "\t";

/** A CSV text larger than this is converted in a worker. A smaller one is converted here. */
const WORKER_THRESHOLD = 1_000_000;
/** A CSV result larger than this is not put in the text box. */
const SHOW_LIMIT = 1_000_000;

const createWorker = (): WorkerLike =>
    new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function baseName(name: string): string {
    return safeFileName(name.replace(/\.[^.]+$/, ""), "data");
}

export default function CsvXlsx({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [mode, setMode] = useState<Mode>("to-xlsx");
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");
    const sheetNameId = useId();

    // CSV to XLSX
    const [text, setText] = useState("");
    const [fileName, setFileName] = useState("data");
    const [delimiter, setDelimiter] = useState<DelimiterChoice>("auto");
    const [sheetName, setSheetName] = useState("Sheet1");
    const [detectNumbers, setDetectNumbers] = useState(true);
    const [header, setHeader] = useState(true);
    const [rightToLeft, setRightToLeft] = useState(locale === "fa");
    const [xlsx, setXlsx] = useState<ToolResult<XlsxOutput> | null>(null);
    const [busy, setBusy] = useState(false);

    // XLSX to CSV
    const [book, setBook] = useState<ToolResult<Workbook> | null>(null);
    const [reading, setReading] = useState(false);
    const [sheetIndex, setSheetIndex] = useState(0);
    const [csvDelimiter, setCsvDelimiter] = useState<"," | ";" | "\t">(",");
    const [bom, setBom] = useState(true);
    const [xlsxName, setXlsxName] = useState("data");

    const large = text.length > WORKER_THRESHOLD;
    const input = useMemo(
        () => ({ text, delimiter, sheetName, detectNumbers, header, rightToLeft }),
        [text, delimiter, sheetName, detectNumbers, header, rightToLeft],
    );

    useEffect(() => {
        if (mode !== "to-xlsx" || text.trim() === "") return;
        const controller = new AbortController();
        void (async () => {
            setBusy(true);
            let result: ToolResult<XlsxOutput>;
            if (large) {
                const run = await runInWorker<WorkerInput, WorkerOutput>(
                    createWorker,
                    { op: "to-xlsx", input },
                    { signal: controller.signal, timeoutMs: 120_000 },
                );
                result = !run.ok
                    ? run
                    : run.value.op === "to-xlsx"
                      ? { ok: true, value: run.value.output }
                      : { ok: false, error: toToolError(new Error("worker")) };
            } else {
                try {
                    result = { ok: true, value: await csvToXlsx(input) };
                } catch (error) {
                    result = { ok: false, error: toToolError(error) };
                }
            }
            if (controller.signal.aborted) return;
            setXlsx(result);
            setBusy(false);
        })();
        return () => controller.abort();
    }, [mode, text, large, input]);

    // An empty text shows no result, even when an older result is still stored.
    const shownXlsx = text.trim() === "" ? null : xlsx;

    const readCsvFile = async (file: File) => {
        setFileName(baseName(file.name));
        setText(await file.text());
    };

    const readXlsxFile = async (file: File) => {
        setXlsxName(baseName(file.name));
        setReading(true);
        setBook(null);
        setSheetIndex(0);
        const bytes = new Uint8Array(await file.arrayBuffer());
        const result = await runInWorker<WorkerInput, WorkerOutput>(
            createWorker,
            { op: "from-xlsx", bytes },
            { timeoutMs: 120_000, transfer: [bytes.buffer] },
        );
        setBook(
            result.ok && result.value.op === "from-xlsx"
                ? { ok: true, value: result.value.workbook }
                : result.ok
                  ? null
                  : result,
        );
        setReading(false);
    };

    const sheet = book?.ok
        ? book.value.sheets[Math.min(sheetIndex, book.value.sheets.length - 1)]
        : undefined;
    const csv = useMemo(
        () => (sheet ? sheetToCsv(sheet.rows, { delimiter: csvDelimiter, bom }) : ""),
        [sheet, csvDelimiter, bom],
    );

    const summary =
        shownXlsx?.ok === true
            ? [
                  `${number.format(shownXlsx.value.rows)} ${t("rows")} × ${number.format(shownXlsx.value.columns)} ${t("columns")}`,
                  `${number.format(Math.round(shownXlsx.value.bytes.length / 102.4) / 10)} KB`,
                  shownXlsx.value.truncated > 0
                      ? `${number.format(shownXlsx.value.truncated)} ${t("cutCells")}`
                      : "",
              ]
                  .filter(Boolean)
                  .join(" · ")
            : "";
    const error: ToolError | null =
        mode === "to-xlsx"
            ? shownXlsx && !shownXlsx.ok
                ? shownXlsx.error
                : null
            : book && !book.ok
              ? book.error
              : null;

    return (
        <div className="flex flex-col gap-6">
            <Segmented<Mode>
                legend={t("mode")}
                value={mode}
                onChange={setMode}
                options={[
                    { value: "to-xlsx", label: t("toXlsx") },
                    { value: "to-csv", label: t("toCsv") },
                ]}
            />

            {mode === "to-xlsx" ? (
                <>
                    <Pane
                        label={t("csvInput")}
                        locale={locale}
                        code
                        value={large ? "" : text}
                        onChange={(event) => setText(event.target.value)}
                        placeholder={large ? t("tooLargeToShow") : t("csvPlaceholder")}
                        className="min-h-48"
                        data-tool-input=""
                    />
                    <FileDrop
                        locale={locale}
                        accept=".csv,.tsv,.txt,text/csv,text/plain"
                        onFile={(file) => void readCsvFile(file)}
                    />
                    <div className="grid gap-3 sm:grid-cols-2">
                        <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
                            {t("delimiter")}
                            <select
                                value={delimiter}
                                onChange={(event) =>
                                    setDelimiter(event.target.value as DelimiterChoice)
                                }
                                className={FIELD}
                            >
                                <option value="auto">{t("auto")}</option>
                                <option value=",">{t("comma")}</option>
                                <option value=";">{t("semicolon")}</option>
                                <option value={"\t"}>{t("tab")}</option>
                            </select>
                        </label>
                        <div className="flex flex-col gap-1.5">
                            <label
                                htmlFor={sheetNameId}
                                className="text-xs font-semibold text-muted"
                            >
                                {t("sheetName")}
                            </label>
                            <input
                                id={sheetNameId}
                                dir="auto"
                                value={sheetName}
                                onChange={(event) => setSheetName(event.target.value)}
                                maxLength={31}
                                autoComplete="off"
                                className={FIELD}
                            />
                        </div>
                    </div>
                    <div className="flex flex-col gap-2">
                        <Checkbox
                            label={t("detectNumbers")}
                            checked={detectNumbers}
                            onChange={setDetectNumbers}
                        />
                        <Checkbox label={t("header")} checked={header} onChange={setHeader} />
                        <Checkbox
                            label={t("rtl")}
                            checked={rightToLeft}
                            onChange={setRightToLeft}
                        />
                    </div>
                    {busy && <p className="text-sm text-muted">{t("working")}</p>}
                    {error && <ErrorMessage error={error} locale={locale} />}
                    <Pane
                        label={t("result")}
                        locale={locale}
                        value={summary}
                        readOnly
                        stats={false}
                        className="min-h-20"
                        data-tool-output=""
                    />
                    <div className="flex justify-end">
                        <Button
                            variant="primary"
                            disabled={!shownXlsx?.ok}
                            onClick={() =>
                                shownXlsx?.ok &&
                                downloadBlob(
                                    new Blob([shownXlsx.value.bytes as BlobPart], {
                                        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                                    }),
                                    `${fileName}.xlsx`,
                                )
                            }
                        >
                            {t("downloadXlsx")}
                        </Button>
                    </div>
                </>
            ) : (
                <>
                    <FileDrop
                        locale={locale}
                        accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                        hint={t("chooseXlsx")}
                        onFile={(file) => void readXlsxFile(file)}
                    />
                    {reading && <p className="text-sm text-muted">{t("working")}</p>}
                    {error && <ErrorMessage error={error} locale={locale} />}
                    {book?.ok && (
                        <>
                            <div className="grid gap-3 sm:grid-cols-3">
                                <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
                                    {t("sheet")}
                                    <select
                                        value={sheetIndex}
                                        onChange={(event) =>
                                            setSheetIndex(Number(event.target.value))
                                        }
                                        className={FIELD}
                                    >
                                        {book.value.sheets.map((item, index) => (
                                            <option key={index} value={index}>
                                                {item.name || `#${index + 1}`}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                                <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
                                    {t("delimiter")}
                                    <select
                                        value={csvDelimiter}
                                        onChange={(event) =>
                                            setCsvDelimiter(event.target.value as "," | ";" | "\t")
                                        }
                                        className={FIELD}
                                    >
                                        <option value=",">{t("comma")}</option>
                                        <option value=";">{t("semicolon")}</option>
                                        <option value={"\t"}>{t("tab")}</option>
                                    </select>
                                </label>
                            </div>
                            <Checkbox label={t("bom")} checked={bom} onChange={setBom} />
                        </>
                    )}
                    <Pane
                        label={t("csvOutput")}
                        locale={locale}
                        code
                        value={csv.length > SHOW_LIMIT ? "" : csv}
                        readOnly
                        placeholder={csv.length > SHOW_LIMIT ? t("tooLargeToShow") : t("needFile")}
                        className="min-h-48"
                        actions={<CopyButton text={csv} locale={locale} compact />}
                    />
                    <div className="flex justify-end">
                        <Button
                            variant="primary"
                            disabled={csv === ""}
                            onClick={() =>
                                downloadBlob(
                                    new Blob([csv], { type: "text/csv;charset=utf-8" }),
                                    `${xlsxName}${book?.ok && book.value.sheets.length > 1 ? `-${baseName(sheet?.name ?? "")}` : ""}.csv`,
                                )
                            }
                        >
                            {t("downloadCsv")}
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
}

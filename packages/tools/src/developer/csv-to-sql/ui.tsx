import { useDeferredValue, useId, useMemo, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Button,
    Checkbox,
    CopyButton,
    ErrorMessage,
    Pane,
    PaneAction,
    PasteButton,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { dialectLabels, strings } from "./i18n";
import { csvToSql, DIALECTS, type Dialect, type SqlResult } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function CsvToSql({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [input, setInput] = useState("");
    const [dialect, setDialect] = useState<Dialect>("postgresql");
    const [table, setTable] = useState("data");
    const [create, setCreate] = useState(true);
    const [emptyAsNull, setEmptyAsNull] = useState(true);
    const [batch, setBatch] = useState("500");
    const dialectId = useId();
    const tableId = useId();
    const batchId = useId();
    const deferredInput = useDeferredValue(input);

    const result = useMemo((): ToolResult<SqlResult> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return {
                ok: true,
                value: csvToSql(deferredInput, {
                    dialect,
                    table,
                    create,
                    emptyAsNull,
                    batch: Number(batch) || 500,
                }),
            };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, dialect, table, create, emptyAsNull, batch]);
    const output = result?.ok ? result.value.sql : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={dialectId} className="text-xs font-semibold text-muted">
                        {t("dialect")}
                    </label>
                    <select
                        id={dialectId}
                        value={dialect}
                        onChange={(event) => setDialect(event.target.value as Dialect)}
                        className={FIELD}
                    >
                        {DIALECTS.map((value) => (
                            <option key={value} value={value}>
                                {dialectLabels[value]}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={tableId} className="text-xs font-semibold text-muted">
                        {t("table")}
                    </label>
                    <input
                        id={tableId}
                        dir="ltr"
                        value={table}
                        onChange={(event) => setTable(event.target.value)}
                        autoComplete="off"
                        spellCheck={false}
                        className={`${FIELD} font-mono`}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={batchId} className="text-xs font-semibold text-muted">
                        {t("batch")}
                    </label>
                    <input
                        id={batchId}
                        type="number"
                        dir="ltr"
                        min={1}
                        value={batch}
                        onChange={(event) => setBatch(event.target.value)}
                        className={FIELD}
                    />
                </div>
            </div>
            <div className="flex flex-wrap gap-x-6">
                <Checkbox label={t("create")} checked={create} onChange={setCreate} />
                <Checkbox
                    label={t("emptyAsNull")}
                    checked={emptyAsNull}
                    onChange={setEmptyAsNull}
                />
            </div>
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <Pane
                    label={`${UI_STRINGS.input[locale]}: CSV`}
                    locale={locale}
                    code
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder={UI_STRINGS.inputHere[locale]}
                    className="min-h-72"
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
                <Pane
                    label={`${UI_STRINGS.output[locale]}: SQL`}
                    locale={locale}
                    code
                    value={output}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    className="min-h-72"
                    actions={<CopyButton text={output} locale={locale} compact />}
                    data-tool-output=""
                />
            </div>
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">{t("note")}</p>
                <Button
                    variant="primary"
                    disabled={output === ""}
                    onClick={() =>
                        downloadBlob(
                            new Blob([output], { type: "application/sql" }),
                            `${table.trim() || "data"}.sql`,
                        )
                    }
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

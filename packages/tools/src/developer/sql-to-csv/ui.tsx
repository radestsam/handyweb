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
import { strings } from "./i18n";
import { readInserts, tableToCsv, type InsertTable } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function SqlToCsv({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [input, setInput] = useState("");
    const [backslash, setBackslash] = useState(true);
    const [nullText, setNullText] = useState(false);
    const [chosen, setChosen] = useState("");
    const tableId = useId();
    const deferredInput = useDeferredValue(input);
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const result = useMemo((): ToolResult<InsertTable[]> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return { ok: true, value: readInserts(deferredInput, { backslash }) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, backslash]);
    const tables = result?.ok ? result.value : [];
    const table = tables.find((item) => item.name === chosen) ?? tables[0];
    const output = table ? tableToCsv(table, nullText ? "NULL" : "") : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-x-6">
                <Checkbox label={t("backslash")} checked={backslash} onChange={setBackslash} />
                <Checkbox label={t("nullText")} checked={nullText} onChange={setNullText} />
            </div>
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <Pane
                    label={`${UI_STRINGS.input[locale]}: SQL`}
                    locale={locale}
                    code
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder="INSERT INTO users (id, name) VALUES (1, 'Sara');"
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
                    label={`${UI_STRINGS.output[locale]}: CSV`}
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
            {result?.ok && tables.length === 0 && (
                <p className="text-sm text-muted">{t("noInserts")}</p>
            )}
            {tables.length > 0 && table && (
                <div className="flex flex-wrap items-end justify-between gap-3">
                    {tables.length > 1 ? (
                        <div className="flex w-full flex-col gap-1.5 sm:w-72">
                            <label htmlFor={tableId} className="text-xs font-semibold text-muted">
                                {t("table")}
                            </label>
                            <select
                                id={tableId}
                                dir="ltr"
                                value={table.name}
                                onChange={(event) => setChosen(event.target.value)}
                                className={FIELD}
                            >
                                {tables.map((item) => (
                                    <option key={item.name} value={item.name}>
                                        {item.name} ({item.rows.length})
                                    </option>
                                ))}
                            </select>
                        </div>
                    ) : (
                        <p className="text-sm text-muted">
                            <bdi className="font-mono">{table.name}</bdi> ·{" "}
                            {number.format(table.rows.length)} {t("rows")}
                        </p>
                    )}
                    <Button
                        variant="primary"
                        onClick={() =>
                            downloadBlob(
                                new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), output], {
                                    type: "text/csv;charset=utf-8",
                                }),
                                `${table.name.replace(/[^\w.-]+/g, "_")}.csv`,
                            )
                        }
                    >
                        {UI_STRINGS.download[locale]}
                    </Button>
                </div>
            )}
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

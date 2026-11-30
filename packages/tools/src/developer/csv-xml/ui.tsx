import { useDeferredValue, useId, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    CopyButton,
    ErrorMessage,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { csvToXml, xmlToCsv, type Direction } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function CsvXml({ locale, presetOptions }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [direction, setDirection] = useState<Direction>(
        presetOptions?.["direction"] === "csv-to-xml" ? "csv-to-xml" : "xml-to-csv",
    );
    const [input, setInput] = useState("");
    const [root, setRoot] = useState("rows");
    const [row, setRow] = useState("row");
    const rootId = useId();
    const rowId = useId();
    const deferredInput = useDeferredValue(input);
    const toCsv = direction === "xml-to-csv";

    const result = useMemo((): ToolResult<{ text: string; note: string }> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            if (toCsv) {
                const value = xmlToCsv(deferredInput);
                return {
                    ok: true,
                    value: { text: value.csv, note: value.flattened ? "flattened" : "" },
                };
            }
            return { ok: true, value: { text: csvToXml(deferredInput, { root, row }), note: "" } };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, toCsv, root, row]);
    const output = result?.ok ? result.value.text : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Direction>
                    legend={t("direction")}
                    value={direction}
                    onChange={setDirection}
                    options={[
                        { value: "xml-to-csv", label: t("xmlToCsv") },
                        { value: "csv-to-xml", label: t("csvToXml") },
                    ]}
                />
                {!toCsv && (
                    <>
                        <div className="flex w-36 flex-col gap-1.5">
                            <label htmlFor={rootId} className="text-xs font-semibold text-muted">
                                {t("root")}
                            </label>
                            <input
                                id={rootId}
                                dir="ltr"
                                value={root}
                                onChange={(e) => setRoot(e.target.value)}
                                className={FIELD}
                            />
                        </div>
                        <div className="flex w-36 flex-col gap-1.5">
                            <label htmlFor={rowId} className="text-xs font-semibold text-muted">
                                {t("row")}
                            </label>
                            <input
                                id={rowId}
                                dir="ltr"
                                value={row}
                                onChange={(e) => setRow(e.target.value)}
                                className={FIELD}
                            />
                        </div>
                    </>
                )}
            </div>
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <Pane
                    label={`${UI_STRINGS.input[locale]}: ${toCsv ? "XML" : "CSV"}`}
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
                    label={`${UI_STRINGS.output[locale]}: ${toCsv ? "CSV" : "XML"}`}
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
            {result?.ok && result.value.note === "flattened" && (
                <p className="rounded-xl border border-primary/40 bg-primary-soft px-4 py-2 text-sm">
                    {t("flattened")}
                </p>
            )}
            <p className="text-xs text-muted">{toCsv ? t("xmlRules") : t("csvRules")}</p>
        </div>
    );
}

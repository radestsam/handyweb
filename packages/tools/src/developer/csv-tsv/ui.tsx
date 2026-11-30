import { useDeferredValue, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Checkbox,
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
import { convert, type ConvertResult, type Direction } from "./logic";

export default function CsvTsv({ locale, presetOptions }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [direction, setDirection] = useState<Direction>(
        presetOptions?.["direction"] === "tsv-to-csv" ? "tsv-to-csv" : "csv-to-tsv",
    );
    const [strict, setStrict] = useState(false);
    const [input, setInput] = useState("");
    const deferredInput = useDeferredValue(input);
    const toTsv = direction === "csv-to-tsv";
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const result = useMemo((): ToolResult<ConvertResult> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return {
                ok: true,
                value: convert(deferredInput, { direction, csvDelimiter: "auto", strict }),
            };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, direction, strict]);
    const value = result?.ok ? result.value : null;
    const output = value?.text ?? "";

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Direction>
                    legend={t("direction")}
                    value={direction}
                    onChange={setDirection}
                    options={[
                        { value: "csv-to-tsv", label: t("csvToTsv") },
                        { value: "tsv-to-csv", label: t("tsvToCsv") },
                    ]}
                />
                {toTsv && <Checkbox label={t("strict")} checked={strict} onChange={setStrict} />}
            </div>
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <Pane
                    label={`${UI_STRINGS.input[locale]}: ${toTsv ? "CSV" : "TSV"}`}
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
                    label={`${UI_STRINGS.output[locale]}: ${toTsv ? "TSV" : "CSV"}`}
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
            {value && value.replaced > 0 && (
                <p className="text-sm text-muted">
                    {t("replaced")}: {number.format(value.replaced)}
                </p>
            )}
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

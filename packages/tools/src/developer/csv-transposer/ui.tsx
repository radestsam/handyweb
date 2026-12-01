import { useDeferredValue, useMemo, useState } from "react";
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
import { transposeCsv, type Delimiter, type TransposeResult } from "./logic";

type Output = Delimiter | "same";

export default function CsvTransposer({ locale }: ToolUiProps) {
    const [input, setInput] = useState("");
    const [output, setOutput] = useState<Output>("same");
    const deferredInput = useDeferredValue(input);
    const t = (key: keyof typeof strings) => strings[key][locale];
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const result = useMemo((): ToolResult<TransposeResult> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return { ok: true, value: transposeCsv(deferredInput, { delimiter: "auto", output }) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, output]);
    const value = result?.ok ? result.value : null;
    const csv = value?.csv ?? "";

    return (
        <div className="flex flex-col gap-6">
            <Segmented<Output>
                legend={t("outDelimiter")}
                value={output}
                onChange={setOutput}
                options={[
                    { value: "same", label: t("same") },
                    { value: ",", label: t("comma") },
                    { value: ";", label: t("semicolon") },
                    { value: "\t", label: t("tab") },
                ]}
            />
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <Pane
                    label={t("inputLabel")}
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
                    label={t("outputLabel")}
                    locale={locale}
                    code
                    value={csv}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    className="min-h-72"
                    stats={false}
                    meta={
                        value && (
                            <span>
                                {t("size")}: {number.format(value.rows)} {t("rows")} ×{" "}
                                {number.format(value.columns)} {t("columns")}
                            </span>
                        )
                    }
                    actions={<CopyButton text={csv} locale={locale} compact />}
                    data-tool-output=""
                />
            </div>
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
        </div>
    );
}

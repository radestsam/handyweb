import { useDeferredValue, useMemo, useState } from "react";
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
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { reportLabels, stepLabels, strings } from "./i18n";
import { cleanCsv, type CleanOptions, type CleanReport, type CleanResult } from "./logic";

type Step = keyof typeof stepLabels;

const STEPS: readonly Step[] = [
    "trim",
    "collapseSpaces",
    "emptyRows",
    "emptyColumns",
    "duplicates",
    "fixWidth",
    "latinDigits",
    "invisible",
];

export default function CsvCleaner({ locale }: ToolUiProps) {
    const [input, setInput] = useState("");
    const [header, setHeader] = useState(true);
    const [steps, setSteps] = useState<Record<Step, boolean>>({
        trim: true,
        collapseSpaces: false,
        emptyRows: true,
        emptyColumns: false,
        duplicates: true,
        fixWidth: false,
        latinDigits: false,
        invisible: true,
    });
    const deferredInput = useDeferredValue(input);
    const t = (key: keyof typeof strings) => strings[key][locale];
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const result = useMemo((): ToolResult<CleanResult> | null => {
        if (deferredInput.trim() === "") return null;
        const options: CleanOptions = { delimiter: "auto", header, ...steps };
        try {
            return { ok: true, value: cleanCsv(deferredInput, options) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, header, steps]);
    const cleaned = result?.ok ? result.value : null;
    const output = cleaned?.csv ?? "";
    const changes = cleaned
        ? (Object.entries(cleaned.report) as Array<[keyof CleanReport, number]>).filter(
              ([, count]) => count > 0,
          )
        : [];

    return (
        <div className="flex flex-col gap-6">
            <fieldset className="flex flex-col gap-1">
                <legend className="mb-2 text-xs font-semibold text-muted">{t("steps")}</legend>
                <div className="grid gap-x-6 sm:grid-cols-2">
                    {STEPS.map((step) => (
                        <Checkbox
                            key={step}
                            label={stepLabels[step][locale]}
                            checked={steps[step]}
                            onChange={(checked) => setSteps({ ...steps, [step]: checked })}
                        />
                    ))}
                    <Checkbox label={t("header")} checked={header} onChange={setHeader} />
                </div>
            </fieldset>
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <div className="flex flex-col gap-3">
                    <Pane
                        label={t("inputLabel")}
                        locale={locale}
                        code
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        placeholder={UI_STRINGS.inputHere[locale]}
                        className="min-h-64"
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
                    <FileDrop
                        locale={locale}
                        accept=".csv,.tsv,.txt,text/csv,text/plain"
                        hint={t("fileHint")}
                        onFile={(file) => void file.text().then(setInput)}
                    />
                </div>
                <Pane
                    label={t("outputLabel")}
                    locale={locale}
                    code
                    value={output}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    className="min-h-64"
                    actions={
                        <>
                            <CopyButton text={output} locale={locale} compact />
                        </>
                    }
                    data-tool-output=""
                />
            </div>
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {cleaned && (
                <section className="flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-border bg-bg px-4 py-3 text-sm">
                    <div>
                        <h2 className="font-semibold">{t("report")}</h2>
                        {changes.length === 0 ? (
                            <p className="mt-1 text-muted">{t("noChanges")}</p>
                        ) : (
                            <ul className="mt-1 list-disc ps-5" data-tool-report="">
                                {changes.map(([key, count]) => (
                                    <li key={key}>
                                        {reportLabels[key][locale]}: {number.format(count)}
                                    </li>
                                ))}
                            </ul>
                        )}
                        <p className="mt-2 text-xs text-muted">
                            {number.format(cleaned.rows)} {t("rows")} ×{" "}
                            {number.format(cleaned.columns)} {t("columns")}
                        </p>
                    </div>
                    <Button
                        variant="primary"
                        onClick={() =>
                            downloadBlob(
                                new Blob([new Uint8Array([0xef, 0xbb, 0xbf]), output], {
                                    type: "text/csv;charset=utf-8",
                                }),
                                "cleaned.csv",
                            )
                        }
                    >
                        {UI_STRINGS.download[locale]}
                    </Button>
                </section>
            )}
        </div>
    );
}

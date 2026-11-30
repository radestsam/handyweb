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
import { languageLabels, strings } from "./i18n";
import { jsonToCode, LANGUAGES, type Language } from "./logic";

const FIELD =
    "min-h-12 w-full rounded-xl border border-border bg-surface-2/60 px-4 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:font-sans placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function initialLanguage(value: unknown): Language {
    return LANGUAGES.includes(value as Language) ? (value as Language) : "typescript";
}

export default function JsonToCode({ locale, presetOptions }: ToolUiProps) {
    const [language, setLanguage] = useState<Language>(
        initialLanguage(presetOptions?.["language"]),
    );
    const [rootName, setRootName] = useState("Root");
    const [input, setInput] = useState("");
    const deferredInput = useDeferredValue(input);
    const nameId = useId();
    const t = (key: keyof typeof strings) => strings[key][locale];

    const result = useMemo((): ToolResult<string> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return { ok: true, value: jsonToCode(deferredInput, { language, rootName }) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, language, rootName]);
    const output = result?.ok ? result.value : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end gap-4">
                <Segmented<Language>
                    legend={t("language")}
                    value={language}
                    onChange={setLanguage}
                    options={LANGUAGES.map((value) => ({ value, label: languageLabels[value] }))}
                />
                <div className="flex w-full flex-col gap-1.5 sm:w-56">
                    <label htmlFor={nameId} className="text-xs font-semibold text-muted">
                        {t("rootName")}
                    </label>
                    <input
                        id={nameId}
                        dir="ltr"
                        value={rootName}
                        onChange={(event) => setRootName(event.target.value)}
                        placeholder="Root"
                        autoComplete="off"
                        spellCheck={false}
                        className={FIELD}
                    />
                </div>
            </div>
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
                    label={`${UI_STRINGS.output[locale]}: ${languageLabels[language]}`}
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
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

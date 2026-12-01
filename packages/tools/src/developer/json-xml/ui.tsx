import { useDeferredValue, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Checkbox,
    CopyButton,
    ErrorMessage,
    Icon,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { jsonToXml, xmlToJson, type Direction } from "./logic";

export default function JsonXml({ locale, presetOptions }: ToolUiProps) {
    const [direction, setDirection] = useState<Direction>(
        presetOptions?.["direction"] === "xml-to-json" ? "xml-to-json" : "json-to-xml",
    );
    const [input, setInput] = useState("");
    const [types, setTypes] = useState(false);
    const deferredInput = useDeferredValue(input);
    const t = (key: keyof typeof strings) => strings[key][locale];
    const toXml = direction === "json-to-xml";

    const result = useMemo((): ToolResult<string> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return {
                ok: true,
                value: toXml
                    ? jsonToXml(deferredInput, { root: "root", indent: 2 })
                    : xmlToJson(deferredInput, { types, indent: 2 }),
            };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, toXml, types]);
    const output = result?.ok ? result.value : "";

    const swap = () => {
        if (!result?.ok) return;
        setInput(output);
        setDirection(toXml ? "xml-to-json" : "json-to-xml");
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Direction>
                    legend={t("direction")}
                    value={direction}
                    onChange={setDirection}
                    options={[
                        { value: "json-to-xml", label: t("jsonToXml") },
                        { value: "xml-to-json", label: t("xmlToJson") },
                    ]}
                />
                {!toXml && <Checkbox label={t("types")} checked={types} onChange={setTypes} />}
            </div>
            <div className="grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr]">
                <Pane
                    label={`${UI_STRINGS.input[locale]}: ${toXml ? "JSON" : "XML"}`}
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
                <div className="flex items-center justify-center">
                    <button
                        type="button"
                        onClick={swap}
                        disabled={!result?.ok}
                        aria-label={t("swap")}
                        title={t("swap")}
                        className="grid size-11 place-items-center rounded-full border border-border bg-surface text-muted transition-[color,transform,border-color] duration-200 hover:border-focus hover:text-text active:scale-95 disabled:opacity-40"
                    >
                        <Icon name="swap" className="size-4 rotate-90 lg:rotate-0" />
                    </button>
                </div>
                <Pane
                    label={`${UI_STRINGS.output[locale]}: ${toXml ? "XML" : "JSON"}`}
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
            <p className="text-xs text-muted">{t("mapping")}</p>
        </div>
    );
}

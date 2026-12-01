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
import { generateSchema, type Draft } from "./logic";

export default function JsonSchemaGenerator({ locale }: ToolUiProps) {
    const [draft, setDraft] = useState<Draft>("2020-12");
    const [formats, setFormats] = useState(true);
    const [strict, setStrict] = useState(false);
    const [input, setInput] = useState("");
    const deferredInput = useDeferredValue(input);
    const t = (key: keyof typeof strings) => strings[key][locale];

    const result = useMemo((): ToolResult<string> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return { ok: true, value: generateSchema(deferredInput, { draft, formats, strict }) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, draft, formats, strict]);
    const output = result?.ok ? result.value : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Draft>
                    legend={t("draft")}
                    value={draft}
                    onChange={setDraft}
                    options={[
                        { value: "2020-12", label: "2020-12" },
                        { value: "07", label: "Draft 7" },
                    ]}
                />
                <Checkbox label={t("formats")} checked={formats} onChange={setFormats} />
                <Checkbox label={t("strict")} checked={strict} onChange={setStrict} />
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
                    label={t("outputLabel")}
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

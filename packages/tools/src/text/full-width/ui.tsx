import { useMemo, useState } from "react";
import {
    CopyButton,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { changedText, modeLabels, strings } from "./i18n";
import { WIDTH_MODES, convertWidth, type WidthMode } from "./logic";

export default function FullWidth({ locale, presetOptions }: ToolUiProps) {
    const preset = presetOptions?.["mode"];
    const [mode, setMode] = useState<WidthMode>(
        WIDTH_MODES.find((value) => value === preset) ?? "half",
    );
    const [text, setText] = useState("");
    const result = useMemo(() => convertWidth(text, mode), [text, mode]);

    return (
        <div className="flex flex-col gap-5">
            <Segmented<WidthMode>
                legend={strings.mode[locale]}
                value={mode}
                onChange={setMode}
                options={WIDTH_MODES.map((value) => ({
                    value,
                    label: modeLabels[value][locale],
                }))}
            />
            <div className="grid gap-3 lg:grid-cols-2">
                <Pane
                    label={UI_STRINGS.input[locale]}
                    locale={locale}
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    placeholder={UI_STRINGS.inputHere[locale]}
                    actions={
                        <>
                            <PasteButton locale={locale} onPaste={setText} />
                            <PaneAction
                                icon="clear"
                                label={UI_STRINGS.clear[locale]}
                                onClick={() => setText("")}
                                disabled={text === ""}
                            />
                        </>
                    }
                    data-tool-input=""
                />
                <Pane
                    label={UI_STRINGS.output[locale]}
                    locale={locale}
                    value={result.text}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    actions={<CopyButton text={result.text} locale={locale} compact />}
                    data-tool-output=""
                />
            </div>
            {text !== "" && (
                <p className="text-sm text-muted" aria-live="polite" data-width-changed>
                    {changedText(result.changed, locale)}
                </p>
            )}
        </div>
    );
}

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
import { modeLabels, strings } from "./i18n";
import { ROT_MODES, rotate, type RotMode } from "./logic";

export default function Rot13({ locale, presetOptions }: ToolUiProps) {
    const preset = presetOptions?.["mode"];
    const [mode, setMode] = useState<RotMode>(
        ROT_MODES.find((value) => value === preset) ?? "rot13",
    );
    const [text, setText] = useState("");
    const output = useMemo(() => rotate(text, mode), [text, mode]);

    return (
        <div className="flex flex-col gap-5">
            <Segmented<RotMode>
                legend={strings.mode[locale]}
                value={mode}
                onChange={setMode}
                options={ROT_MODES.map((value) => ({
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
                    value={output}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    actions={<CopyButton text={output} locale={locale} compact />}
                    data-tool-output=""
                />
            </div>
            <p className="text-sm text-muted">{strings.note[locale]}</p>
        </div>
    );
}

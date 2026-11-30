import { useDeferredValue, useId, useState } from "react";
import {
    Button,
    Checkbox,
    CopyButton,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { buildChangelog, type Style } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function today(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

export default function ChangelogGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [log, setLog] = useState("");
    const [version, setVersion] = useState("1.0.0");
    // The date starts empty: a date made while the page builds would not match the visit.
    const [date, setDate] = useState("");
    const [style, setStyle] = useState<Style>("keep-a-changelog");
    const [all, setAll] = useState(false);
    const versionId = useId();
    const dateId = useId();
    const deferredLog = useDeferredValue(log);
    const output =
        deferredLog.trim() === ""
            ? ""
            : buildChangelog({ log: deferredLog, version, date, style, all });

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={versionId} className="text-xs font-semibold text-muted">
                        {t("version")}
                    </label>
                    <input
                        id={versionId}
                        dir="ltr"
                        value={version}
                        onChange={(e) => setVersion(e.target.value)}
                        className={FIELD}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={dateId} className="text-xs font-semibold text-muted">
                        {t("date")}
                    </label>
                    <div className="flex gap-2">
                        <input
                            id={dateId}
                            dir="ltr"
                            value={date}
                            onChange={(e) => setDate(e.target.value)}
                            placeholder="YYYY-MM-DD"
                            className={FIELD}
                        />
                        <Button onClick={() => setDate(today())}>{t("today")}</Button>
                    </div>
                </div>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Style>
                    legend={t("style")}
                    value={style}
                    onChange={setStyle}
                    options={[
                        { value: "keep-a-changelog", label: "Keep a Changelog" },
                        { value: "conventional", label: "Conventional" },
                    ]}
                />
                <Checkbox label={t("all")} checked={all} onChange={setAll} />
            </div>
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <Pane
                    label={t("log")}
                    locale={locale}
                    code
                    value={log}
                    onChange={(event) => setLog(event.target.value)}
                    placeholder={"a1b2c3d feat: add search\ne4f5a6b fix: keep the session"}
                    className="min-h-72"
                    actions={
                        <>
                            <PasteButton locale={locale} onPaste={setLog} />
                            <PaneAction
                                icon="clear"
                                label={UI_STRINGS.clear[locale]}
                                onClick={() => setLog("")}
                                disabled={log === ""}
                            />
                        </>
                    }
                    data-tool-input=""
                />
                <Pane
                    label="CHANGELOG.md"
                    locale={locale}
                    code
                    value={output}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    className="min-h-72 whitespace-pre-wrap"
                    actions={<CopyButton text={output} locale={locale} compact />}
                    data-tool-output=""
                />
            </div>
            <p className="text-xs text-muted">
                {t("hint")}{" "}
                <code dir="ltr" className="font-mono">
                    git log --oneline v1.0.0..HEAD
                </code>
            </p>
        </div>
    );
}

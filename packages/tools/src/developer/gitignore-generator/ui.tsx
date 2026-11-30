import { useId, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import { Button, CopyButton, Pane, UI_STRINGS, type ToolUiProps } from "@handyweb/core/ui";
import { groupLabels, strings } from "./i18n";
import { buildGitignore, findTemplates } from "./logic";
import { TEMPLATES, type Template } from "./templates";

const GROUPS: ReadonlyArray<Template["group"]> = [
    "language",
    "framework",
    "editor",
    "system",
    "other",
];

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-4 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function GitignoreGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [query, setQuery] = useState("");
    const [chosen, setChosen] = useState<string[]>([]);
    const [custom, setCustom] = useState("");
    const searchId = useId();
    const customId = useId();

    const found = findTemplates(query);
    const output = buildGitignore(chosen, custom);
    const toggle = (id: string) =>
        setChosen(chosen.includes(id) ? chosen.filter((item) => item !== id) : [...chosen, id]);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
                <label htmlFor={searchId} className="text-xs font-semibold text-muted">
                    {t("search")}
                </label>
                <input
                    id={searchId}
                    type="search"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Node, Python, macOS…"
                    autoComplete="off"
                    className={FIELD}
                />
            </div>
            <div className="flex flex-col gap-4">
                {found.length === 0 && <p className="text-sm text-muted">{t("noMatch")}</p>}
                {GROUPS.map((group) => {
                    const items = found.filter((template) => template.group === group);
                    if (items.length === 0) return null;
                    return (
                        <fieldset key={group}>
                            <legend className="mb-2 text-xs font-semibold text-muted">
                                {groupLabels[group][locale]}
                            </legend>
                            <div className="flex flex-wrap gap-2">
                                {items.map((template) => {
                                    const on = chosen.includes(template.id);
                                    return (
                                        <button
                                            key={template.id}
                                            type="button"
                                            aria-pressed={on}
                                            onClick={() => toggle(template.id)}
                                            className={`min-h-10 rounded-full border px-4 text-sm transition-colors ${on ? "border-primary bg-primary-soft font-semibold text-text" : "border-border text-muted hover:text-text"}`}
                                        >
                                            <bdi>{template.name}</bdi>
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>
                    );
                })}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
                <span className="text-xs font-semibold text-muted">{t("chosen")}:</span>
                {chosen.length === 0 ? (
                    <span className="text-muted">{t("none")}</span>
                ) : (
                    <>
                        <bdi>
                            {chosen
                                .map((id) => TEMPLATES.find((item) => item.id === id)?.name)
                                .join(locale === "fa" ? "، " : ", ")}
                        </bdi>
                        <Button
                            variant="ghost"
                            className="min-h-9 px-3"
                            onClick={() => setChosen([])}
                        >
                            {t("clearAll")}
                        </Button>
                    </>
                )}
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={customId} className="text-xs font-semibold text-muted">
                    {t("custom")}
                </label>
                <textarea
                    id={customId}
                    dir="ltr"
                    rows={3}
                    value={custom}
                    onChange={(event) => setCustom(event.target.value)}
                    placeholder={"*.pem\nsecrets/"}
                    spellCheck={false}
                    className={`${FIELD} resize-y py-3 font-mono`}
                    data-tool-input=""
                />
            </div>
            <Pane
                label=".gitignore"
                locale={locale}
                code
                value={output}
                readOnly
                placeholder={UI_STRINGS.outputHere[locale]}
                className="min-h-72"
                stats={false}
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-col gap-1 text-xs text-muted">
                    <p>{t("note")}</p>
                    <p>{t("rename")}</p>
                </div>
                <Button
                    variant="primary"
                    disabled={output === ""}
                    onClick={() =>
                        downloadBlob(new Blob([output], { type: "text/plain" }), "gitignore")
                    }
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

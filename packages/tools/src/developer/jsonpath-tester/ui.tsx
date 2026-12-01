import { useDeferredValue, useId, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    CopyButton,
    ErrorMessage,
    Ltr,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { examples, strings } from "./i18n";
import { runQuery, type Match } from "./logic";

const FIELD =
    "min-h-12 w-full rounded-xl border border-border bg-surface-2/60 px-4 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:font-sans placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

type View = "values" | "paths";

export default function JsonPathTester({ locale }: ToolUiProps) {
    const [query, setQuery] = useState("$");
    const [input, setInput] = useState("");
    const [view, setView] = useState<View>("values");
    const deferredInput = useDeferredValue(input);
    const deferredQuery = useDeferredValue(query);
    const queryId = useId();
    const t = (key: keyof typeof strings) => strings[key][locale];

    const result = useMemo((): ToolResult<Match[]> | null => {
        if (deferredInput.trim() === "" || deferredQuery.trim() === "") return null;
        try {
            return { ok: true, value: runQuery(deferredInput, deferredQuery) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, deferredQuery]);
    const matches = result?.ok ? result.value : null;
    const output = matches
        ? view === "values"
            ? JSON.stringify(
                  matches.map((match) => match.value),
                  null,
                  2,
              )
            : matches.map((match) => match.path).join("\n")
        : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
                <label htmlFor={queryId} className="text-xs font-semibold text-muted">
                    {t("query")}
                </label>
                <input
                    id={queryId}
                    dir="ltr"
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="$.store.book[?@.price < 10].title"
                    autoComplete="off"
                    spellCheck={false}
                    className={FIELD}
                    data-tool-query=""
                />
                <details className="text-sm">
                    <summary className="cursor-pointer py-1 text-xs font-semibold text-muted">
                        {t("examples")}
                    </summary>
                    <ul className="mt-1 flex flex-col gap-1">
                        {examples.map((example) => (
                            <li key={example.query}>
                                <button
                                    type="button"
                                    onClick={() => setQuery(example.query)}
                                    className="flex w-full flex-wrap items-baseline gap-x-3 rounded-lg px-2 py-1.5 text-start hover:bg-surface-2"
                                >
                                    <Ltr as="code" className="font-mono">
                                        {example.query}
                                    </Ltr>
                                    <span className="text-xs text-muted">
                                        {example.label[locale]}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                </details>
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
                    label={UI_STRINGS.output[locale]}
                    locale={locale}
                    code
                    value={output}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    className="min-h-72"
                    stats={false}
                    meta={
                        matches && (
                            <span data-tool-count={matches.length}>
                                {new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en").format(
                                    matches.length,
                                )}{" "}
                                {t("matches")}
                            </span>
                        )
                    }
                    actions={<CopyButton text={output} locale={locale} compact />}
                    data-tool-output=""
                />
            </div>
            <Segmented<View>
                legend={t("show")}
                value={view}
                onChange={setView}
                options={[
                    { value: "values", label: t("values") },
                    { value: "paths", label: t("paths") },
                ]}
            />
            {matches && matches.length === 0 && (
                <p className="text-sm text-muted">{t("noMatch")}</p>
            )}
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
        </div>
    );
}

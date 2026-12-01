import { useDeferredValue, useId, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    ErrorMessage,
    Ltr,
    Pane,
    PaneAction,
    PasteButton,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { MAX_MATCHES, testSelector, type SelectorResult } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function CssSelectorTester({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [html, setHtml] = useState("");
    const [selector, setSelector] = useState("li");
    const selectorId = useId();
    const deferredHtml = useDeferredValue(html);
    const deferredSelector = useDeferredValue(selector);
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const result = useMemo((): ToolResult<SelectorResult> | null => {
        if (deferredHtml.trim() === "" || deferredSelector.trim() === "") return null;
        try {
            return { ok: true, value: testSelector(deferredHtml, deferredSelector) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredHtml, deferredSelector]);
    const value = result?.ok ? result.value : null;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
                <label htmlFor={selectorId} className="text-xs font-semibold text-muted">
                    {t("selector")}
                </label>
                <input
                    id={selectorId}
                    dir="ltr"
                    value={selector}
                    onChange={(event) => setSelector(event.target.value)}
                    placeholder="ul > li.item:not(.done)"
                    autoComplete="off"
                    spellCheck={false}
                    className={FIELD}
                />
            </div>
            <Pane
                label={`${UI_STRINGS.input[locale]}: HTML`}
                locale={locale}
                code
                value={html}
                onChange={(event) => setHtml(event.target.value)}
                placeholder={UI_STRINGS.inputHere[locale]}
                className="min-h-56"
                actions={
                    <>
                        <PasteButton locale={locale} onPaste={setHtml} />
                        <PaneAction
                            icon="clear"
                            label={UI_STRINGS.clear[locale]}
                            onClick={() => setHtml("")}
                            disabled={html === ""}
                        />
                    </>
                }
                data-tool-input=""
            />
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {value && (
                <>
                    <section className="rounded-2xl border border-border bg-bg px-4 py-3 text-sm">
                        <h2 className="text-xs font-semibold text-muted">{t("specificity")}</h2>
                        <ul className="mt-1 flex flex-col gap-1">
                            {value.specificities.map((item) => (
                                <li
                                    key={item.selector}
                                    className="flex flex-wrap items-baseline gap-x-3"
                                >
                                    <Ltr as="code" className="font-mono">
                                        {item.selector}
                                    </Ltr>
                                    <Ltr as="code" className="font-mono font-semibold">
                                        ({item.value.join(", ")})
                                    </Ltr>
                                </li>
                            ))}
                        </ul>
                        <p className="mt-1 text-xs text-muted">{t("specificityNote")}</p>
                    </section>
                    <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                        <h2 className="border-b border-border/70 px-4 py-2.5 text-xs font-semibold text-muted">
                            {t("matches")}: {number.format(value.total)}
                            {value.total > MAX_MATCHES &&
                                ` (${t("shown")} ${number.format(MAX_MATCHES)})`}
                        </h2>
                        {value.total === 0 ? (
                            <p className="px-4 py-3 text-sm text-muted">{t("none")}</p>
                        ) : (
                            <ol className="max-h-[28rem] divide-y divide-border/50 overflow-auto">
                                {value.matches.map((match, index) => (
                                    <li
                                        key={index}
                                        className="flex flex-col gap-0.5 px-4 py-2 text-sm"
                                    >
                                        <Ltr
                                            as="code"
                                            className="font-mono text-xs text-muted break-all"
                                        >
                                            {match.path}
                                        </Ltr>
                                        <Ltr as="code" className="font-mono break-all">
                                            {match.tag}
                                        </Ltr>
                                        {match.text && (
                                            <bdi className="text-xs text-muted">{match.text}</bdi>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        )}
                    </section>
                </>
            )}
            <input
                type="hidden"
                readOnly
                value={value ? String(value.total) : ""}
                data-tool-output=""
            />
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

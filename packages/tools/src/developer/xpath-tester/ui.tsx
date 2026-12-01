import { useDeferredValue, useId, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    CopyButton,
    ErrorMessage,
    Ltr,
    Pane,
    PaneAction,
    PasteButton,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { evaluateXPath, MAX_NODES, resultText, type XPathValue } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function XPathTester({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [xml, setXml] = useState("");
    const [expression, setExpression] = useState("//*");
    const [prefix, setPrefix] = useState("d");
    const expressionId = useId();
    const prefixId = useId();
    const deferredXml = useDeferredValue(xml);
    const deferredExpression = useDeferredValue(expression);
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const result = useMemo((): ToolResult<XPathValue> | null => {
        if (deferredXml.trim() === "" || deferredExpression.trim() === "") return null;
        try {
            return {
                ok: true,
                value: evaluateXPath(deferredXml, deferredExpression, prefix.trim() || "d"),
            };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredXml, deferredExpression, prefix]);
    const value = result?.ok ? result.value : null;
    const output = value ? resultText(value) : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-[1fr_8rem]">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={expressionId} className="text-xs font-semibold text-muted">
                        {t("expression")}
                    </label>
                    <input
                        id={expressionId}
                        dir="ltr"
                        value={expression}
                        onChange={(event) => setExpression(event.target.value)}
                        placeholder="//book[@lang='fa']/title"
                        autoComplete="off"
                        spellCheck={false}
                        className={FIELD}
                        data-tool-xpath=""
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={prefixId} className="text-xs font-semibold text-muted">
                        {t("prefix")}
                    </label>
                    <input
                        id={prefixId}
                        dir="ltr"
                        value={prefix}
                        onChange={(event) => setPrefix(event.target.value)}
                        autoComplete="off"
                        spellCheck={false}
                        className={FIELD}
                    />
                </div>
            </div>
            <Pane
                label={`${UI_STRINGS.input[locale]}: XML`}
                locale={locale}
                code
                value={xml}
                onChange={(event) => setXml(event.target.value)}
                placeholder={UI_STRINGS.inputHere[locale]}
                className="min-h-56"
                actions={
                    <>
                        <PasteButton locale={locale} onPaste={setXml} />
                        <PaneAction
                            icon="clear"
                            label={UI_STRINGS.clear[locale]}
                            onClick={() => setXml("")}
                            disabled={xml === ""}
                        />
                    </>
                }
                data-tool-input=""
            />
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {value && (
                <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                    <div className="flex items-center justify-between gap-2 border-b border-border/70 ps-4 pe-1.5 py-1">
                        <h2 className="text-xs font-semibold text-muted">
                            {value.kind === "nodes"
                                ? `${t("nodes")}: ${number.format(value.nodes.length)}${value.nodes.length >= MAX_NODES ? "+" : ""}`
                                : t(value.kind)}
                        </h2>
                        <CopyButton text={output} locale={locale} compact />
                    </div>
                    {value.kind === "nodes" ? (
                        value.nodes.length === 0 ? (
                            <p className="px-4 py-3 text-sm text-muted">{t("none")}</p>
                        ) : (
                            <ul className="max-h-[28rem] divide-y divide-border/50 overflow-auto">
                                {value.nodes.map((node, index) => (
                                    <li
                                        key={index}
                                        className="flex flex-col gap-1 px-4 py-2 text-sm"
                                    >
                                        <span className="text-xs text-muted">
                                            {node.type} ·{" "}
                                            <Ltr as="code" className="font-mono">
                                                {node.path}
                                            </Ltr>
                                        </span>
                                        <bdi className="font-mono text-xs break-all whitespace-pre-wrap">
                                            {node.text}
                                        </bdi>
                                    </li>
                                ))}
                            </ul>
                        )
                    ) : (
                        <p className="px-4 py-3 font-mono text-sm" dir="auto">
                            {String(value.value)}
                        </p>
                    )}
                </section>
            )}
            <input type="hidden" readOnly value={output} data-tool-output="" />
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

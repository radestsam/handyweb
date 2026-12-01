import { useDeferredValue, useId, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import { Checkbox, ErrorMessage, Ltr, Pane, type ToolUiProps } from "@handyweb/core/ui";
import { strings } from "./i18n";
import { compileRules, testPaths, type PathResult } from "./logic";

const FIELD =
    "w-full resize-y rounded-xl border border-border bg-surface-2/60 px-4 py-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function GlobTester({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [patterns, setPatterns] = useState("src/**/*.ts\n!**/*.test.ts");
    const [paths, setPaths] = useState("");
    const [dot, setDot] = useState(false);
    const [caseInsensitive, setCaseInsensitive] = useState(false);
    const patternsId = useId();
    const deferredPaths = useDeferredValue(paths);
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const result = useMemo((): ToolResult<PathResult[]> | null => {
        if (deferredPaths.trim() === "") return null;
        try {
            return {
                ok: true,
                value: testPaths(deferredPaths, compileRules(patterns, { dot, caseInsensitive })),
            };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredPaths, patterns, dot, caseInsensitive]);
    const rows = result?.ok ? result.value : [];
    const matched = rows.filter((row) => row.matched);

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
                <label htmlFor={patternsId} className="text-xs font-semibold text-muted">
                    {t("patterns")}
                </label>
                <textarea
                    id={patternsId}
                    dir="ltr"
                    rows={4}
                    value={patterns}
                    onChange={(event) => setPatterns(event.target.value)}
                    spellCheck={false}
                    className={FIELD}
                />
                <p className="text-xs text-muted">{t("patternsHint")}</p>
            </div>
            <div className="flex flex-wrap gap-x-6">
                <Checkbox label={t("dot")} checked={dot} onChange={setDot} />
                <Checkbox
                    label={t("case")}
                    checked={caseInsensitive}
                    onChange={setCaseInsensitive}
                />
            </div>
            <Pane
                label={t("paths")}
                locale={locale}
                code
                value={paths}
                onChange={(event) => setPaths(event.target.value)}
                placeholder={"src/index.ts\nsrc/index.test.ts\nREADME.md"}
                className="min-h-48"
                data-tool-input=""
            />
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {rows.length > 0 && (
                <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                    <h2 className="border-b border-border/70 px-4 py-2.5 text-xs font-semibold text-muted">
                        {t("results")}: {number.format(matched.length)} /{" "}
                        {number.format(rows.length)}
                    </h2>
                    <ul className="max-h-96 divide-y divide-border/50 overflow-auto">
                        {rows.map((row, index) => (
                            <li
                                key={index}
                                className="flex flex-wrap items-center gap-x-3 px-4 py-1.5 text-sm"
                            >
                                <span
                                    className={`w-20 shrink-0 text-xs font-semibold ${row.matched ? "text-success" : "text-muted"}`}
                                >
                                    {row.matched ? `✓ ${t("match")}` : `✗ ${t("noMatch")}`}
                                </span>
                                <Ltr as="code" className="min-w-0 flex-1 font-mono break-all">
                                    {row.path}
                                </Ltr>
                                {row.rule && (
                                    <Ltr as="code" className="font-mono text-xs text-muted">
                                        {row.rule}
                                    </Ltr>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>
            )}
            <input
                type="hidden"
                readOnly
                value={result?.ok ? `${matched.length}/${rows.length}` : ""}
                data-tool-output=""
            />
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

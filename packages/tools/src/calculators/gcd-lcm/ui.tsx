import { useId, useState } from "react";
import { toToolError } from "@handyweb/core/runtime";
import { CopyButton, ErrorMessage, Ltr, type ToolUiProps } from "@handyweb/core/ui";
import { strings } from "./i18n";
import { gcdLcm, type GcdLcmResult } from "./logic";

export default function GcdLcm({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [text, setText] = useState("");
    const id = useId();
    const hintId = useId();
    let result: GcdLcmResult | null = null;
    let error = null;
    try {
        result = gcdLcm(text);
    } catch (caught) {
        error = toToolError(caught);
    }

    const rows = result
        ? [
              { key: "gcd" as const, value: result.gcd.toString() },
              { key: "lcm" as const, value: result.lcm.toString() },
          ]
        : [];

    return (
        <div className="flex flex-col gap-5">
            <label htmlFor={id} className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
                {t("input")}
                <textarea
                    id={id}
                    dir="ltr"
                    rows={3}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="12, 18, 30"
                    aria-describedby={hintId}
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    className="w-full rounded-xl border border-border bg-surface-2/60 px-3 py-2 font-mono text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]"
                    data-tool-input=""
                />
            </label>
            <p id={hintId} className="-mt-3 text-xs text-muted">
                {t("hint")}
            </p>
            {error && <ErrorMessage error={error} locale={locale} />}
            {result && (
                <dl className="grid gap-2 sm:grid-cols-2" aria-live="polite">
                    {rows.map((row) => (
                        <div
                            key={row.key}
                            className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border bg-bg ps-3 pe-1.5 py-1"
                        >
                            <div className="min-w-0">
                                <dt className="text-xs text-muted">{t(row.key)}</dt>
                                <dd
                                    className="font-mono text-xl font-semibold break-all"
                                    data-result={row.key}
                                >
                                    <Ltr>{row.value}</Ltr>
                                </dd>
                            </div>
                            <CopyButton text={row.value} locale={locale} compact />
                        </div>
                    ))}
                </dl>
            )}
            {result?.gcd === 1n && <p className="text-sm text-muted">{t("coprime")}</p>}
            <input
                type="hidden"
                value={result ? `gcd=${result.gcd} lcm=${result.lcm}` : ""}
                readOnly
                data-tool-output=""
            />
        </div>
    );
}

import { useId, useState } from "react";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import { CopyButton, ErrorMessage, Ltr, type ToolUiProps } from "@handyweb/core/ui";
import { NumberField } from "../shared/NumberField";
import { strings } from "./i18n";
import { convert, type Notations } from "./logic";

function parseFigures(text: string): number | null | undefined {
    const latin = text.trim().replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
    if (latin === "") return null;
    const value = Number(latin);
    return /^\d+$/.test(latin) && value >= 1 && value <= 100 ? value : undefined;
}

export default function ScientificNotation({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [text, setText] = useState("");
    const [figuresText, setFiguresText] = useState("");
    const id = useId();
    const hintId = useId();
    const figures = parseFigures(figuresText);

    let result: Notations | null = null;
    let error: ToolError | null = null;
    if (figures === undefined) {
        error = { code: "invalid-input", message: strings.figuresError };
    } else {
        try {
            result = convert(text, figures);
        } catch (caught) {
            error = toToolError(caught);
        }
    }

    const rows = result
        ? (["scientific", "e", "engineering", "decimal"] as const).map((key) => ({
              key,
              value: result[key],
          }))
        : [];
    const count = result?.significant.toLocaleString(locale === "fa" ? "fa-IR" : "en");

    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-3 sm:grid-cols-[3fr_1fr]">
                <label
                    htmlFor={id}
                    className="flex min-w-0 flex-col gap-1.5 text-xs font-semibold text-muted"
                >
                    {t("input")}
                    <input
                        id={id}
                        dir="ltr"
                        autoComplete="off"
                        spellCheck={false}
                        inputMode="decimal"
                        placeholder="0.00056"
                        aria-describedby={hintId}
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        className="min-h-12 w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-lg text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]"
                        data-tool-input=""
                    />
                </label>
                <NumberField
                    label={t("figures")}
                    value={figuresText}
                    onChange={setFiguresText}
                    inputMode="numeric"
                />
            </div>
            <p id={hintId} className="-mt-3 text-xs text-muted">
                {t("hint")}
            </p>
            {error && <ErrorMessage error={error} locale={locale} />}
            {result && (
                <>
                    <dl className="grid gap-2 sm:grid-cols-2" aria-live="polite">
                        {rows.map((row) => (
                            <div
                                key={row.key}
                                className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border bg-bg ps-3 pe-1.5 py-1"
                            >
                                <div className="min-w-0">
                                    <dt className="text-xs text-muted">{t(row.key)}</dt>
                                    <dd
                                        className="font-mono text-lg font-semibold break-all"
                                        data-notation={row.key}
                                    >
                                        {row.value === null ? (
                                            <span className="font-sans text-sm font-normal text-muted">
                                                {t("tooLong")}
                                            </span>
                                        ) : (
                                            <Ltr>{row.value}</Ltr>
                                        )}
                                    </dd>
                                </div>
                                {row.value !== null && (
                                    <CopyButton text={row.value} locale={locale} compact />
                                )}
                            </div>
                        ))}
                    </dl>
                    <p className="text-sm text-muted">
                        {count} {t("significant")}
                    </p>
                </>
            )}
            <input type="hidden" value={result?.e ?? ""} readOnly data-tool-output="" />
        </div>
    );
}

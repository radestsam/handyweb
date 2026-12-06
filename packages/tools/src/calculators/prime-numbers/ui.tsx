import { useDeferredValue, useState } from "react";
import type { Locale } from "@handyweb/core";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    CopyButton,
    ErrorMessage,
    Ltr,
    Pane,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { NumberField } from "../shared/NumberField";
import { countText, modeLabels, strings } from "./i18n";
import {
    PRIME_MODES,
    checkPrime,
    primesInRange,
    type PrimeCheck,
    type PrimeMode,
    type PrimeRange,
} from "./logic";

export default function PrimeNumbers({ locale, presetOptions }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const preset = presetOptions?.["mode"];
    const [mode, setMode] = useState<PrimeMode>(
        PRIME_MODES.find((value) => value === preset) ?? "check",
    );
    const [number, setNumber] = useState("");
    const [from, setFrom] = useState("1");
    const [to, setTo] = useState("100");
    const deferredFrom = useDeferredValue(from);
    const deferredTo = useDeferredValue(to);

    let check: PrimeCheck | null = null;
    let range: PrimeRange | null = null;
    let error: ToolError | null = null;
    try {
        if (mode === "check") check = checkPrime(number);
        else range = primesInRange(deferredFrom, deferredTo);
    } catch (caught) {
        error = toToolError(caught);
    }
    const list = range ? range.primes.join(", ") : "";

    return (
        <div className="flex flex-col gap-5">
            <Segmented<PrimeMode>
                legend={t("mode")}
                value={mode}
                onChange={setMode}
                options={PRIME_MODES.map((value) => ({
                    value,
                    label: modeLabels[value][locale],
                }))}
            />
            {mode === "check" ? (
                <>
                    <div className="max-w-md">
                        <NumberField
                            label={t("number")}
                            value={number}
                            onChange={setNumber}
                            inputMode="numeric"
                            placeholder="97"
                            data-tool-input=""
                        />
                    </div>
                    {error && <ErrorMessage error={error} locale={locale} />}
                    {check && <CheckResult check={check} locale={locale} />}
                    <input
                        type="hidden"
                        value={
                            check ? `${check.value}: ${check.prime ? "prime" : "not prime"}` : ""
                        }
                        readOnly
                        data-tool-output=""
                    />
                </>
            ) : (
                <>
                    <div className="grid max-w-md grid-cols-2 gap-3">
                        <NumberField
                            label={t("from")}
                            value={from}
                            onChange={setFrom}
                            inputMode="numeric"
                            data-tool-input=""
                        />
                        <NumberField
                            label={t("to")}
                            value={to}
                            onChange={setTo}
                            inputMode="numeric"
                        />
                    </div>
                    {error && <ErrorMessage error={error} locale={locale} />}
                    {range && (
                        <p className="text-sm" aria-live="polite" data-prime-count>
                            {countText(range.count, range.primes.length, locale)}
                        </p>
                    )}
                    <Pane
                        label={t("primes")}
                        locale={locale}
                        value={list}
                        readOnly
                        code
                        placeholder={UI_STRINGS.outputHere[locale]}
                        actions={<CopyButton text={list} locale={locale} compact />}
                        data-tool-output=""
                    />
                </>
            )}
        </div>
    );
}

function CheckResult({ check, locale }: { check: PrimeCheck; locale: Locale }) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const value = check.value.toString();
    const factors = check.factors?.map(String).join(" × ") ?? "";
    const rows = [
        { key: "previous" as const, value: check.previous?.toString() ?? null },
        { key: "next" as const, value: check.next.toString() },
    ];
    return (
        <div className="flex flex-col gap-3" aria-live="polite">
            <p className="text-lg font-semibold" data-prime-verdict>
                <Ltr>{value}</Ltr> {check.prime ? t("prime") : t("notPrime")}
            </p>
            <dl className="grid gap-2 sm:grid-cols-3">
                <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border bg-bg ps-3 pe-1.5 py-1 sm:col-span-3">
                    <div className="min-w-0">
                        <dt className="text-xs text-muted">{t("factors")}</dt>
                        <dd className="font-mono text-base break-all" data-prime-factors>
                            {check.factors ? (
                                <Ltr>{factors}</Ltr>
                            ) : (
                                <span className="font-sans text-sm text-muted">
                                    {check.value < 2n ? t("none") : t("noFactors")}
                                </span>
                            )}
                        </dd>
                    </div>
                    {check.factors && <CopyButton text={factors} locale={locale} compact />}
                </div>
                {rows.map((row) => (
                    <div
                        key={row.key}
                        className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-border bg-bg ps-3 pe-1.5 py-1"
                    >
                        <div className="min-w-0">
                            <dt className="text-xs text-muted">{t(row.key)}</dt>
                            <dd className="font-mono text-base break-all">
                                {row.value ? (
                                    <Ltr>{row.value}</Ltr>
                                ) : (
                                    <span className="font-sans text-sm text-muted">
                                        {t("none")}
                                    </span>
                                )}
                            </dd>
                        </div>
                        {row.value && <CopyButton text={row.value} locale={locale} compact />}
                    </div>
                ))}
            </dl>
        </div>
    );
}

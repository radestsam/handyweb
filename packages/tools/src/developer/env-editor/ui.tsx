import { useDeferredValue, useMemo, useState } from "react";
import {
    Checkbox,
    CopyButton,
    Ltr,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { issueLabels, strings } from "./i18n";
import { isSecret, parseEnv, writeEnv, type Output } from "./logic";

const MASK = "••••••••";

export default function EnvEditor({ locale }: ToolUiProps) {
    const [input, setInput] = useState("");
    const [output, setOutput] = useState<Output>("example");
    const [sort, setSort] = useState(false);
    const [dedupe, setDedupe] = useState(false);
    const [reveal, setReveal] = useState(false);
    const deferredInput = useDeferredValue(input);
    const t = (key: keyof typeof strings) => strings[key][locale];
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const parsed = useMemo(
        () => (deferredInput.trim() === "" ? null : parseEnv(deferredInput)),
        [deferredInput],
    );
    const text = parsed ? writeEnv(parsed, { output, sort, dedupe }) : "";
    const entries = parsed?.items.filter((item) => item.kind === "entry") ?? [];
    const secrets = entries.filter((entry) => isSecret(entry.key, entry.value)).length;

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("inputLabel")}
                locale={locale}
                code
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={"DATABASE_URL=postgres://…\nPORT=8080"}
                className="min-h-48"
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

            {parsed && parsed.issues.length > 0 && (
                <section
                    className="rounded-2xl border border-primary/40 bg-primary-soft px-4 py-3 text-sm"
                    data-tool-issues={parsed.issues.length}
                >
                    <h2 className="font-semibold">{t("issues")}</h2>
                    <ul className="mt-1 list-disc ps-5">
                        {parsed.issues.map((issue, index) => (
                            <li key={index}>
                                {t("line")} {number.format(issue.line)}
                                {issue.key && (
                                    <>
                                        {" "}
                                        (
                                        <Ltr as="code" className="font-mono">
                                            {issue.key}
                                        </Ltr>
                                        )
                                    </>
                                )}
                                : {issueLabels[issue.kind][locale]}
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            {entries.length > 0 && (
                <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-1.5">
                        <h2 className="text-xs font-semibold text-muted">
                            {t("variables")} ({number.format(entries.length)}
                            {secrets > 0 &&
                                `${locale === "fa" ? "، " : ", "}${number.format(secrets)} ${t("secretCount")}`}
                            )
                        </h2>
                        <Checkbox label={t("reveal")} checked={reveal} onChange={setReveal} />
                    </div>
                    <div className="max-h-96 overflow-auto">
                        <table className="w-full text-sm">
                            <thead className="text-xs text-muted">
                                <tr className="border-b border-border/70">
                                    <th scope="col" className="px-4 py-2 text-start font-semibold">
                                        {t("key")}
                                    </th>
                                    <th scope="col" className="px-4 py-2 text-start font-semibold">
                                        {t("value")}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {entries.map((entry, index) => {
                                    const secret = isSecret(entry.key, entry.value);
                                    const hidden = secret && !reveal;
                                    return (
                                        <tr
                                            key={index}
                                            className="border-b border-border/40 last:border-b-0"
                                        >
                                            <td className="px-4 py-1.5 align-top">
                                                <Ltr as="code" className="font-mono">
                                                    {entry.key}
                                                </Ltr>
                                            </td>
                                            <td
                                                className="px-4 py-1.5"
                                                data-secret={secret || undefined}
                                            >
                                                {hidden ? (
                                                    <span
                                                        className="font-mono text-muted"
                                                        aria-label={t("hidden")}
                                                    >
                                                        {MASK}
                                                    </span>
                                                ) : (
                                                    <bdi className="font-mono break-all whitespace-pre-wrap">
                                                        {entry.value}
                                                    </bdi>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}

            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Output>
                    legend={t("output")}
                    value={output}
                    onChange={setOutput}
                    options={[
                        { value: "example", label: ".env.example" },
                        { value: "env", label: t("formatted") },
                        { value: "json", label: "JSON" },
                    ]}
                />
                <Checkbox label={t("sort")} checked={sort} onChange={setSort} />
                <Checkbox label={t("dedupe")} checked={dedupe} onChange={setDedupe} />
            </div>
            <Pane
                label={UI_STRINGS.output[locale]}
                locale={locale}
                code
                value={text}
                readOnly
                placeholder={UI_STRINGS.outputHere[locale]}
                className="min-h-48"
                actions={<CopyButton text={text} locale={locale} compact />}
                data-tool-output=""
            />
            {output !== "example" && secrets > 0 && (
                <p className="text-sm text-muted">{t("outputSecrets")}</p>
            )}
        </div>
    );
}

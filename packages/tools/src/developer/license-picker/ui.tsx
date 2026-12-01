import { useId, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import {
    Button,
    CopyButton,
    Ltr,
    Pane,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { questions, strings } from "./i18n";
import {
    licenseText,
    pickLicenses,
    spdxUrl,
    type Answer,
    type Answers,
    type License,
    type LicenseId,
} from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function LicensePicker({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [answers, setAnswers] = useState<Answers>({
        shareChanges: "any",
        network: "any",
        patents: "any",
        attribution: "any",
    });
    const [chosen, setChosen] = useState<LicenseId>("MIT");
    const [year, setYear] = useState("");
    const [holder, setHolder] = useState("");
    const yearId = useId();
    const holderId = useId();
    const matches = pickLicenses(answers);
    const text =
        holder.trim() === "" ? "" : (licenseText(chosen, year.trim(), holder.trim()) ?? "");
    const traits = (license: License) =>
        [
            license.copyleft === "none"
                ? t("permissive")
                : license.copyleft === "weak"
                  ? t("weakCopyleft")
                  : t("strongCopyleft"),
            license.patents ? t("patents") : null,
            license.network ? t("network") : null,
            license.notice ? t("notice") : t("noNotice"),
            license.stateChanges ? t("stateChanges") : null,
        ].filter(Boolean);

    return (
        <div className="flex flex-col gap-6">
            <p className="rounded-xl border border-primary/40 bg-primary-soft px-4 py-2 text-sm">
                {t("notAdvice")}
            </p>
            <div className="flex flex-col gap-4">
                {(Object.keys(questions) as Array<keyof Answers>).map((key) => (
                    <Segmented<Answer>
                        key={key}
                        legend={questions[key][locale]}
                        value={answers[key]}
                        onChange={(value) => setAnswers({ ...answers, [key]: value })}
                        options={[
                            { value: "any", label: t("any") },
                            { value: "yes", label: t("yes") },
                            { value: "no", label: t("no") },
                        ]}
                    />
                ))}
            </div>
            <section className="flex flex-col gap-2">
                <h2 className="text-xs font-semibold text-muted">{t("matches")}</h2>
                {matches.length === 0 && <p className="text-sm text-muted">{t("none")}</p>}
                <ul className="grid gap-2 sm:grid-cols-2">
                    {matches.map((license) => (
                        <li key={license.id}>
                            <button
                                type="button"
                                aria-pressed={chosen === license.id}
                                onClick={() => setChosen(license.id)}
                                className={`flex w-full flex-col items-start gap-1 rounded-xl border px-4 py-3 text-start text-sm transition-colors ${chosen === license.id ? "border-primary bg-primary-soft" : "border-border hover:bg-surface-2"}`}
                            >
                                <span className="font-semibold">
                                    <Ltr>{license.name}</Ltr>
                                </span>
                                <span className="text-xs text-muted">
                                    {traits(license).join(" · ")}
                                </span>
                            </button>
                        </li>
                    ))}
                </ul>
            </section>
            <section className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold">
                    {t("licenseFile")}: <Ltr>{chosen}</Ltr>
                </h2>
                <div className="grid gap-3 sm:grid-cols-[8rem_1fr]">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={yearId} className="text-xs font-semibold text-muted">
                            {t("year")}
                        </label>
                        <input
                            id={yearId}
                            dir="ltr"
                            value={year}
                            onChange={(e) => setYear(e.target.value)}
                            placeholder="2026"
                            className={FIELD}
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={holderId} className="text-xs font-semibold text-muted">
                            {t("holder")}
                        </label>
                        <input
                            id={holderId}
                            dir="auto"
                            value={holder}
                            onChange={(e) => setHolder(e.target.value)}
                            autoComplete="off"
                            className={FIELD}
                            data-tool-input=""
                        />
                    </div>
                </div>
                {licenseText(chosen, "", "") === null ? (
                    <p className="text-sm">
                        {t("longText")}{" "}
                        <a
                            href={spdxUrl(chosen)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline"
                        >
                            <Ltr>{spdxUrl(chosen)}</Ltr>
                        </a>
                    </p>
                ) : (
                    <>
                        <Pane
                            label="LICENSE"
                            locale={locale}
                            code
                            value={text}
                            readOnly
                            stats={false}
                            placeholder={t("needHolder")}
                            className="min-h-72 whitespace-pre-wrap"
                            actions={<CopyButton text={text} locale={locale} compact />}
                        />
                        <div className="flex justify-end">
                            <Button
                                variant="primary"
                                disabled={text === ""}
                                onClick={() =>
                                    downloadBlob(
                                        new Blob([text], { type: "text/plain" }),
                                        "LICENSE",
                                    )
                                }
                            >
                                {UI_STRINGS.download[locale]}
                            </Button>
                        </div>
                    </>
                )}
                <p className="text-xs text-muted">
                    SPDX:{" "}
                    <Ltr as="code" className="font-mono">
                        SPDX-License-Identifier: {chosen}
                    </Ltr>
                </p>
            </section>
            <input
                type="hidden"
                readOnly
                value={holder.trim() === "" ? "" : `${chosen} ${matches.length}`}
                data-tool-output=""
            />
        </div>
    );
}

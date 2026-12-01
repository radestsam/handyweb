import { useId, useState } from "react";
import { Checkbox, CopyButton, Pane, type ToolUiProps } from "@handyweb/core/ui";
import { strings, typeLabels, warningLabels } from "./i18n";
import {
    buildMessage,
    checkMessage,
    gitCommand,
    TYPES,
    type CommitSpec,
    type CommitType,
} from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function CommitMessageGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [spec, setSpec] = useState<CommitSpec>({
        type: "feat",
        scope: "",
        subject: "",
        body: "",
        breaking: false,
        breakingText: "",
        closes: "",
        wrap: true,
    });
    const typeId = useId();
    const scopeId = useId();
    const subjectId = useId();
    const bodyId = useId();
    const breakingId = useId();
    const closesId = useId();
    const set = (change: Partial<CommitSpec>) => setSpec({ ...spec, ...change });
    const ready = spec.subject.trim() !== "";
    const message = ready ? buildMessage(spec) : "";
    const warnings = ready ? checkMessage(spec) : [];
    const subjectLength = [...buildMessage({ ...spec, body: "", closes: "", breakingText: "" })]
        .length;

    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-3 sm:grid-cols-[12rem_1fr]">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={typeId} className="text-xs font-semibold text-muted">
                        {t("type")}
                    </label>
                    <select
                        id={typeId}
                        dir="ltr"
                        value={spec.type}
                        onChange={(event) => set({ type: event.target.value as CommitType })}
                        className={FIELD}
                    >
                        {TYPES.map((type) => (
                            <option key={type} value={type}>
                                {type}: {typeLabels[type][locale]}
                            </option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={scopeId} className="text-xs font-semibold text-muted">
                        {t("scope")}
                    </label>
                    <input
                        id={scopeId}
                        dir="ltr"
                        value={spec.scope}
                        onChange={(event) => set({ scope: event.target.value })}
                        placeholder="api"
                        autoComplete="off"
                        className={FIELD}
                    />
                </div>
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={subjectId} className="text-xs font-semibold text-muted">
                    {t("subject")}
                </label>
                <input
                    id={subjectId}
                    dir="auto"
                    value={spec.subject}
                    onChange={(event) => set({ subject: event.target.value })}
                    placeholder="add login with a one-time code"
                    autoComplete="off"
                    className={FIELD}
                    data-tool-input=""
                />
                <p className={`text-xs ${subjectLength > 72 ? "text-error" : "text-muted"}`}>
                    {t("headerLength")}: {subjectLength} / 72
                </p>
            </div>
            <div className="flex flex-col gap-1.5">
                <label htmlFor={bodyId} className="text-xs font-semibold text-muted">
                    {t("body")}
                </label>
                <textarea
                    id={bodyId}
                    dir="auto"
                    rows={5}
                    value={spec.body}
                    onChange={(event) => set({ body: event.target.value })}
                    placeholder={t("bodyHint")}
                    className={`${FIELD} resize-y py-3`}
                />
            </div>
            <div className="flex flex-wrap gap-x-6">
                <Checkbox
                    label={t("wrap")}
                    checked={spec.wrap}
                    onChange={(wrap) => set({ wrap })}
                />
                <Checkbox
                    label={t("breaking")}
                    checked={spec.breaking}
                    onChange={(breaking) => set({ breaking })}
                />
            </div>
            {spec.breaking && (
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={breakingId} className="text-xs font-semibold text-muted">
                        {t("breakingText")}
                    </label>
                    <input
                        id={breakingId}
                        dir="auto"
                        value={spec.breakingText}
                        onChange={(event) => set({ breakingText: event.target.value })}
                        className={FIELD}
                    />
                </div>
            )}
            <div className="flex flex-col gap-1.5">
                <label htmlFor={closesId} className="text-xs font-semibold text-muted">
                    {t("closes")}
                </label>
                <input
                    id={closesId}
                    dir="ltr"
                    value={spec.closes}
                    onChange={(event) => set({ closes: event.target.value })}
                    placeholder="12, 34"
                    autoComplete="off"
                    className={FIELD}
                />
            </div>
            {warnings.length > 0 && (
                <ul
                    className="list-disc rounded-2xl border border-primary/40 bg-primary-soft px-4 py-3 ps-8 text-sm"
                    data-tool-warnings=""
                >
                    {warnings.map((warning) => (
                        <li key={warning}>{warningLabels[warning][locale]}</li>
                    ))}
                </ul>
            )}
            <Pane
                label={t("message")}
                locale={locale}
                code
                value={message}
                readOnly
                placeholder={t("needSubject")}
                className="min-h-40 whitespace-pre-wrap"
                actions={<CopyButton text={message} locale={locale} compact />}
                data-tool-output=""
            />
            <Pane
                label={t("command")}
                locale={locale}
                code
                value={message ? gitCommand(message) : ""}
                readOnly
                stats={false}
                className="min-h-24"
                actions={
                    <CopyButton text={message ? gitCommand(message) : ""} locale={locale} compact />
                }
            />
        </div>
    );
}

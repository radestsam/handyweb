import { useId, useState, type ReactNode } from "react";
import { Checkbox, CopyButton, Pane, type ToolUiProps } from "@handyweb/core/ui";
import { strings, warningLabels } from "./i18n";
import { buildUtm, type UtmSpec } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
    const id = useId();
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-xs font-semibold text-muted">
                {label}
            </label>
            {children(id)}
        </div>
    );
}

type TextKey = "url" | "source" | "medium" | "campaign" | "id" | "term" | "content";

export default function UtmLinkBuilder({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [spec, setSpec] = useState<UtmSpec>({
        url: "",
        source: "",
        medium: "",
        campaign: "",
        term: "",
        content: "",
        id: "",
        lowercase: true,
    });
    const set = (change: Partial<UtmSpec>) => setSpec({ ...spec, ...change });
    const result = buildUtm(spec);
    const text =
        (key: TextKey, extra: Record<string, unknown> = {}) =>
        (id: string) => (
            <input
                id={id}
                dir="ltr"
                value={spec[key]}
                onChange={(event) => set({ [key]: event.target.value })}
                autoComplete="off"
                className={`${FIELD} font-mono`}
                {...extra}
            />
        );
    const warnings = spec.url.trim() === "" ? [] : result.warnings;

    return (
        <div className="flex flex-col gap-6">
            <Field label={t("url")}>
                {text("url", { "data-tool-input": "", placeholder: "https://example.com/landing" })}
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t("source")}>{text("source")}</Field>
                <Field label={t("medium")}>{text("medium")}</Field>
                <Field label={t("campaign")}>{text("campaign")}</Field>
                <Field label={t("id")}>{text("id")}</Field>
                <Field label={t("term")}>{text("term")}</Field>
                <Field label={t("content")}>{text("content")}</Field>
            </div>
            <Checkbox
                label={t("lowercase")}
                checked={spec.lowercase}
                onChange={(lowercase) => set({ lowercase })}
            />
            {warnings.length > 0 && (
                <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                    {warnings.map((warning) => (
                        <li key={warning}>{warningLabels[warning][locale]}</li>
                    ))}
                </ul>
            )}
            <Pane
                label={t("output")}
                locale={locale}
                code
                value={result.url}
                readOnly
                stats={false}
                placeholder={t("needUrl")}
                className="min-h-24"
                actions={<CopyButton text={result.url} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

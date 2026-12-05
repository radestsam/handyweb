import { useId, useState, type ReactNode } from "react";
import { Checkbox, CopyButton, Pane, Segmented, type ToolUiProps } from "@handyweb/core/ui";
import { strings, warningLabels } from "./i18n";
import {
    DESCRIPTION_MAX,
    TITLE_MAX,
    buildMetaTags,
    checkMeta,
    length,
    type MetaSpec,
    type OgType,
    type TwitterCard,
} from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function Field({
    label,
    hint,
    children,
}: {
    label: string;
    hint?: string;
    children: (id: string) => ReactNode;
}) {
    const id = useId();
    return (
        <div className="flex flex-col gap-1.5">
            <div className="flex items-baseline justify-between gap-3">
                <label htmlFor={id} className="text-xs font-semibold text-muted">
                    {label}
                </label>
                {hint && <span className="text-xs text-muted tabular-nums">{hint}</span>}
            </div>
            {children(id)}
        </div>
    );
}

type TextKey =
    | "title"
    | "description"
    | "canonical"
    | "siteName"
    | "ogImage"
    | "ogLocale"
    | "twitterSite"
    | "themeColor";

export default function MetaTagGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [spec, setSpec] = useState<MetaSpec>({
        title: "",
        description: "",
        canonical: "",
        index: true,
        follow: true,
        viewport: true,
        themeColor: "",
        siteName: "",
        ogType: "website",
        ogImage: "",
        ogLocale: locale === "fa" ? "fa_IR" : "en_US",
        twitterCard: "summary_large_image",
        twitterSite: "",
    });
    const set = (change: Partial<MetaSpec>) => setSpec({ ...spec, ...change });
    const ready = spec.title.trim() !== "" || spec.description.trim() !== "";
    const tags = ready ? buildMetaTags(spec) : "";
    const warnings = ready ? checkMeta(spec) : [];
    const text =
        (key: TextKey, dir: "auto" | "ltr", extra: Record<string, unknown> = {}) =>
        (id: string) => (
            <input
                id={id}
                dir={dir}
                value={spec[key]}
                onChange={(event) => set({ [key]: event.target.value })}
                autoComplete="off"
                className={`${FIELD} ${dir === "ltr" ? "font-mono" : ""}`}
                {...extra}
            />
        );

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-2">
                <Field
                    label={t("title")}
                    hint={`${length(spec.title)} / ${TITLE_MAX} ${t("characters")}`}
                >
                    {text("title", "auto", { "data-tool-input": "" })}
                </Field>
                <Field label={t("siteName")}>{text("siteName", "auto")}</Field>
                <div className="sm:col-span-2">
                    <Field
                        label={t("description")}
                        hint={`${length(spec.description)} / ${DESCRIPTION_MAX} ${t("characters")}`}
                    >
                        {(id) => (
                            <textarea
                                id={id}
                                dir="auto"
                                rows={3}
                                value={spec.description}
                                onChange={(event) => set({ description: event.target.value })}
                                className={`${FIELD} resize-y py-2`}
                            />
                        )}
                    </Field>
                </div>
                <Field label={t("canonical")}>
                    {text("canonical", "ltr", { placeholder: "https://example.com/page/" })}
                </Field>
                <Field label={t("ogImage")}>
                    {text("ogImage", "ltr", { placeholder: "https://example.com/og.png" })}
                </Field>
                <Field label={t("ogLocale")}>{text("ogLocale", "ltr")}</Field>
                <Field label={t("twitterSite")}>
                    {text("twitterSite", "ltr", { placeholder: "@handyweb" })}
                </Field>
                <Field label={t("themeColor")}>
                    {text("themeColor", "ltr", { placeholder: "#1a73e8" })}
                </Field>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<OgType>
                    legend={t("ogType")}
                    value={spec.ogType}
                    onChange={(ogType) => set({ ogType })}
                    options={(["website", "article"] as const).map((value) => ({
                        value,
                        label: value,
                    }))}
                />
                <Segmented<TwitterCard>
                    legend={t("twitterCard")}
                    value={spec.twitterCard}
                    onChange={(twitterCard) => set({ twitterCard })}
                    options={(["summary", "summary_large_image"] as const).map((value) => ({
                        value,
                        label: value,
                    }))}
                />
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2">
                <Checkbox
                    label={t("index")}
                    checked={spec.index}
                    onChange={(index) => set({ index })}
                />
                <Checkbox
                    label={t("follow")}
                    checked={spec.follow}
                    onChange={(follow) => set({ follow })}
                />
                <Checkbox
                    label={t("viewport")}
                    checked={spec.viewport}
                    onChange={(viewport) => set({ viewport })}
                />
            </div>
            {warnings.length > 0 && (
                <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                    {warnings.map((warning) => (
                        <li key={warning}>{warningLabels[warning][locale]}</li>
                    ))}
                </ul>
            )}
            <Pane
                label={t("tags")}
                locale={locale}
                code
                value={tags}
                readOnly
                stats={false}
                className="min-h-72"
                actions={<CopyButton text={tags} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

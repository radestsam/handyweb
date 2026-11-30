import { useId, useState, type ReactNode } from "react";
import { downloadBlob } from "@handyweb/core/files";
import {
    Button,
    Checkbox,
    CopyButton,
    Pane,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings, warningLabels } from "./i18n";
import {
    buildManifest,
    checkManifest,
    htmlTags,
    type Direction,
    type Display,
    type ManifestSpec,
} from "./logic";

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

type TextKey =
    | "name"
    | "shortName"
    | "description"
    | "startUrl"
    | "scope"
    | "themeColor"
    | "backgroundColor"
    | "lang";

export default function PwaManifestGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [spec, setSpec] = useState<ManifestSpec>({
        name: "",
        shortName: "",
        description: "",
        startUrl: "/",
        scope: "/",
        display: "standalone",
        themeColor: "#1a73e8",
        backgroundColor: "#ffffff",
        lang: locale,
        dir: locale === "fa" ? "rtl" : "ltr",
        icons: "/icons/icon-192.png\n/icons/icon-512.png",
        maskable: true,
    });
    const set = (change: Partial<ManifestSpec>) => setSpec({ ...spec, ...change });
    const ready = spec.name.trim() !== "";
    const manifest = ready ? JSON.stringify(buildManifest(spec), null, 2) : "";
    const tags = ready ? htmlTags(spec) : "";
    const warnings = ready ? checkManifest(spec) : [];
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
                <Field label={t("name")}>{text("name", "auto", { "data-tool-input": "" })}</Field>
                <Field label={t("shortName")}>{text("shortName", "auto")}</Field>
                <Field label={t("description")}>{text("description", "auto")}</Field>
                <Field label={t("lang")}>{text("lang", "ltr")}</Field>
                <Field label={t("startUrl")}>{text("startUrl", "ltr")}</Field>
                <Field label={t("scope")}>{text("scope", "ltr")}</Field>
                <Field label={t("themeColor")}>
                    {(id) => (
                        <div className="flex gap-2">
                            <input
                                type="color"
                                value={
                                    /^#[0-9a-f]{6}$/i.test(spec.themeColor)
                                        ? spec.themeColor
                                        : "#000000"
                                }
                                onChange={(event) => set({ themeColor: event.target.value })}
                                aria-label={t("themeColor")}
                                className="h-11 w-12 shrink-0 rounded-lg border border-border bg-transparent"
                            />
                            {text("themeColor", "ltr")(id)}
                        </div>
                    )}
                </Field>
                <Field label={t("backgroundColor")}>
                    {(id) => (
                        <div className="flex gap-2">
                            <input
                                type="color"
                                value={
                                    /^#[0-9a-f]{6}$/i.test(spec.backgroundColor)
                                        ? spec.backgroundColor
                                        : "#ffffff"
                                }
                                onChange={(event) => set({ backgroundColor: event.target.value })}
                                aria-label={t("backgroundColor")}
                                className="h-11 w-12 shrink-0 rounded-lg border border-border bg-transparent"
                            />
                            {text("backgroundColor", "ltr")(id)}
                        </div>
                    )}
                </Field>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Display>
                    legend={t("display")}
                    value={spec.display}
                    onChange={(display) => set({ display })}
                    options={(["standalone", "fullscreen", "minimal-ui", "browser"] as const).map(
                        (value) => ({ value, label: value }),
                    )}
                />
                <Segmented<Direction>
                    legend={t("dir")}
                    value={spec.dir}
                    onChange={(dir) => set({ dir })}
                    options={(["auto", "rtl", "ltr"] as const).map((value) => ({
                        value,
                        label: value,
                    }))}
                />
            </div>
            <Field label={t("icons")}>
                {(id) => (
                    <textarea
                        id={id}
                        dir="ltr"
                        rows={3}
                        value={spec.icons}
                        onChange={(event) => set({ icons: event.target.value })}
                        spellCheck={false}
                        className={`${FIELD} resize-y py-2 font-mono`}
                    />
                )}
            </Field>
            <Checkbox
                label={t("maskable")}
                checked={spec.maskable}
                onChange={(maskable) => set({ maskable })}
            />
            {warnings.length > 0 && (
                <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                    {warnings.map((warning) => (
                        <li key={warning}>{warningLabels[warning][locale]}</li>
                    ))}
                </ul>
            )}
            <div className="grid gap-3 lg:grid-cols-[3fr_2fr]">
                <Pane
                    label="manifest.webmanifest"
                    locale={locale}
                    code
                    value={manifest}
                    readOnly
                    placeholder={t("needName")}
                    className="min-h-80"
                    actions={<CopyButton text={manifest} locale={locale} compact />}
                    data-tool-output=""
                />
                <Pane
                    label={t("tags")}
                    locale={locale}
                    code
                    value={tags}
                    readOnly
                    stats={false}
                    className="min-h-40"
                    actions={<CopyButton text={tags} locale={locale} compact />}
                />
            </div>
            <div className="flex justify-end">
                <Button
                    variant="primary"
                    disabled={manifest === ""}
                    onClick={() =>
                        downloadBlob(
                            new Blob([manifest], { type: "application/manifest+json" }),
                            "manifest.webmanifest",
                        )
                    }
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

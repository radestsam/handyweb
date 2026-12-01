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
import { strings } from "./i18n";
import { buildReadme, type HeadingLanguage, type ReadmeSpec } from "./logic";

const FIELD =
    "w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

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

export default function ReadmeGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [spec, setSpec] = useState<ReadmeSpec>({
        name: "",
        tagline: "",
        description: "",
        features: "",
        install: "",
        usage: "",
        usageLanguage: "bash",
        contributing: true,
        license: "MIT",
        author: "",
        headings: locale,
    });
    const set = (change: Partial<ReadmeSpec>) => setSpec({ ...spec, ...change });
    const output = spec.name.trim() === "" ? "" : buildReadme(spec);
    const input =
        (key: "name" | "tagline" | "license" | "author", dir: "auto" | "ltr", extra = {}) =>
        (id: string) => (
            <input
                id={id}
                dir={dir}
                value={spec[key]}
                onChange={(event) => set({ [key]: event.target.value })}
                autoComplete="off"
                className={`${FIELD} min-h-11`}
                {...extra}
            />
        );
    const area =
        (
            key: "description" | "features" | "install" | "usage",
            dir: "auto" | "ltr",
            rows: number,
            placeholder = "",
        ) =>
        (id: string) => (
            <textarea
                id={id}
                dir={dir}
                rows={rows}
                value={spec[key]}
                onChange={(event) => set({ [key]: event.target.value })}
                placeholder={placeholder}
                spellCheck={dir === "auto"}
                className={`${FIELD} resize-y py-2 ${dir === "ltr" ? "font-mono" : ""}`}
            />
        );

    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t("name")}>{input("name", "auto", { "data-tool-input": "" })}</Field>
                <Field label={t("tagline")}>{input("tagline", "auto")}</Field>
            </div>
            <Field label={t("description")}>{area("description", "auto", 3)}</Field>
            <Field label={t("features")}>{area("features", "auto", 4, t("featuresHint"))}</Field>
            <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t("install")}>
                    {area("install", "ltr", 3, "npm install my-package")}
                </Field>
                <Field label={t("usage")}>{area("usage", "ltr", 3, "my-package --help")}</Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
                <Field label={t("usageLanguage")}>
                    {(id) => (
                        <input
                            id={id}
                            dir="ltr"
                            value={spec.usageLanguage}
                            onChange={(event) => set({ usageLanguage: event.target.value })}
                            className={`${FIELD} min-h-11 font-mono`}
                        />
                    )}
                </Field>
                <Field label={t("license")}>{input("license", "ltr")}</Field>
                <Field label={t("author")}>{input("author", "auto")}</Field>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<HeadingLanguage>
                    legend={t("headings")}
                    value={spec.headings}
                    onChange={(headings) => set({ headings })}
                    options={[
                        { value: "en", label: "English" },
                        { value: "fa", label: "فارسی" },
                    ]}
                />
                <Checkbox
                    label={t("contributing")}
                    checked={spec.contributing}
                    onChange={(contributing) => set({ contributing })}
                />
            </div>
            <Pane
                label="README.md"
                locale={locale}
                code
                value={output}
                readOnly
                placeholder={t("needName")}
                className="min-h-72 whitespace-pre-wrap"
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
            <div className="flex justify-end">
                <Button
                    variant="primary"
                    disabled={output === ""}
                    onClick={() =>
                        downloadBlob(new Blob([output], { type: "text/markdown" }), "README.md")
                    }
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

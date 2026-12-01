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
import { buildNginx, type Mode, type NginxSpec } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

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

export default function NginxConfigGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [spec, setSpec] = useState<NginxSpec>({
        mode: "static",
        domain: "",
        www: true,
        root: "",
        upstream: "http://127.0.0.1:3000",
        https: true,
        gzip: true,
        cache: true,
        headers: true,
        bodySize: "",
    });
    const set = (change: Partial<NginxSpec>) => setSpec({ ...spec, ...change });
    const output = spec.domain.trim() === "" ? "" : buildNginx(spec);
    const text =
        (key: "domain" | "root" | "upstream" | "bodySize", placeholder: string, extra = {}) =>
        (id: string) => (
            <input
                id={id}
                dir="ltr"
                value={spec[key]}
                onChange={(event) => set({ [key]: event.target.value })}
                placeholder={placeholder}
                autoComplete="off"
                spellCheck={false}
                className={FIELD}
                {...extra}
            />
        );

    return (
        <div className="flex flex-col gap-6">
            <Segmented<Mode>
                legend={t("mode")}
                value={spec.mode}
                onChange={(mode) => set({ mode })}
                options={[
                    { value: "static", label: t("static") },
                    { value: "spa", label: t("spa") },
                    { value: "proxy", label: t("proxy") },
                ]}
            />
            <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t("domain")}>
                    {text("domain", "example.com", { "data-tool-input": "" })}
                </Field>
                {spec.mode === "proxy" ? (
                    <Field label={t("upstream")}>{text("upstream", "http://127.0.0.1:3000")}</Field>
                ) : (
                    <Field label={t("root")}>{text("root", "/var/www/example.com")}</Field>
                )}
                <Field label={t("bodySize")}>{text("bodySize", "1")}</Field>
            </div>
            <div className="grid gap-x-6 sm:grid-cols-2">
                <Checkbox
                    label={t("https")}
                    checked={spec.https}
                    onChange={(https) => set({ https })}
                />
                <Checkbox label={t("www")} checked={spec.www} onChange={(www) => set({ www })} />
                <Checkbox
                    label={t("gzip")}
                    checked={spec.gzip}
                    onChange={(gzip) => set({ gzip })}
                />
                <Checkbox
                    label={t("headers")}
                    checked={spec.headers}
                    onChange={(headers) => set({ headers })}
                />
                {spec.mode !== "proxy" && (
                    <Checkbox
                        label={t("cache")}
                        checked={spec.cache}
                        onChange={(cache) => set({ cache })}
                    />
                )}
            </div>
            <Pane
                label="nginx.conf"
                locale={locale}
                code
                value={output}
                readOnly
                stats={false}
                placeholder={t("needDomain")}
                className="min-h-96"
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">{t("note")}</p>
                <Button
                    variant="primary"
                    disabled={output === ""}
                    onClick={() =>
                        downloadBlob(
                            new Blob([output], { type: "text/plain" }),
                            `${spec.domain.trim() || "site"}.conf`,
                        )
                    }
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

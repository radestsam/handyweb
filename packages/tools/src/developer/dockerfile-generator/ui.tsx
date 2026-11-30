import { useId, useState, type ReactNode } from "react";
import { downloadBlob } from "@handyweb/core/files";
import {
    Button,
    CopyButton,
    Pane,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { buildDockerfile, buildDockerignore, DEFAULTS, type DockerSpec, type Stack } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

const LABELS: Record<Stack, string> = {
    node: "Node.js",
    python: "Python",
    go: "Go",
    static: "Static site",
};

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

export default function DockerfileGenerator({ locale, presetOptions }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const initial =
        (["node", "python", "go", "static"] as Stack[]).find(
            (s) => s === presetOptions?.["stack"],
        ) ?? "node";
    const [spec, setSpec] = useState<DockerSpec>({ stack: initial, ...DEFAULTS[initial] });
    const set = (change: Partial<DockerSpec>) => setSpec({ ...spec, ...change });
    const dockerfile = buildDockerfile(spec);
    const ignore = buildDockerignore(spec.stack);
    const text =
        (key: "version" | "port" | "start" | "build" | "output", extra = {}) =>
        (id: string) => (
            <input
                id={id}
                dir="ltr"
                value={spec[key]}
                onChange={(event) => set({ [key]: event.target.value })}
                autoComplete="off"
                spellCheck={false}
                className={FIELD}
                {...extra}
            />
        );

    return (
        <div className="flex flex-col gap-6">
            <Segmented<Stack>
                legend={t("stack")}
                value={spec.stack}
                onChange={(stack) => setSpec({ stack, ...DEFAULTS[stack] })}
                options={(Object.keys(LABELS) as Stack[]).map((value) => ({
                    value,
                    label: value === "static" ? t("static") : LABELS[value],
                }))}
            />
            <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t("version")}>{text("version")}</Field>
                <Field label={t("port")}>{text("port")}</Field>
                {(spec.stack === "node" || spec.stack === "python") && (
                    <Field label={t("start")}>{text("start", { "data-tool-input": "" })}</Field>
                )}
                {(spec.stack === "node" || spec.stack === "static") && (
                    <Field label={t("build")}>{text("build")}</Field>
                )}
                {spec.stack === "static" && <Field label={t("output")}>{text("output")}</Field>}
            </div>
            <div className="grid gap-3 lg:grid-cols-[2fr_1fr]">
                <Pane
                    label="Dockerfile"
                    locale={locale}
                    code
                    value={dockerfile}
                    readOnly
                    stats={false}
                    className="min-h-80"
                    actions={<CopyButton text={dockerfile} locale={locale} compact />}
                    data-tool-output=""
                />
                <Pane
                    label=".dockerignore"
                    locale={locale}
                    code
                    value={ignore}
                    readOnly
                    stats={false}
                    className="min-h-80"
                    actions={<CopyButton text={ignore} locale={locale} compact />}
                />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">{t("note")}</p>
                <Button
                    variant="primary"
                    onClick={() =>
                        downloadBlob(new Blob([dockerfile], { type: "text/plain" }), "Dockerfile")
                    }
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

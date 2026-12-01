import { useDeferredValue, useId, useMemo, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Button,
    CopyButton,
    ErrorMessage,
    Pane,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import {
    METHODS,
    writeOpenApi,
    type ApiSpec,
    type Endpoint,
    type Method,
    type OutputFormat,
} from "./logic";

const FIELD =
    "min-h-11 w-full min-w-0 rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

const blankEndpoint = (): Endpoint => ({
    method: "get",
    path: "",
    summary: "",
    tag: "",
    request: "",
    response: "",
});

function Field({ label, children }: { label: string; children: (id: string) => React.ReactNode }) {
    const id = useId();
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={id} className="text-xs font-semibold text-muted">
                {label}
            </label>
            {children(id)}
        </div>
    );
}

export default function OpenApiGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [spec, setSpec] = useState<ApiSpec>({
        title: "",
        version: "1.0.0",
        description: "",
        server: "https://api.example.com",
        endpoints: [
            {
                method: "get",
                path: "/users",
                summary: "List users",
                tag: "users",
                request: "",
                response: '[{"id": 1, "name": "Sara"}]',
            },
        ],
    });
    const [format, setFormat] = useState<OutputFormat>("yaml");
    const deferred = useDeferredValue(spec);

    const result = useMemo((): ToolResult<string> | null => {
        if (deferred.title.trim() === "") return null;
        try {
            return { ok: true, value: writeOpenApi(deferred, format) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferred, format]);
    const output = result?.ok ? result.value : "";

    const set = (change: Partial<ApiSpec>) => setSpec({ ...spec, ...change });
    const updateEndpoint = (index: number, change: Partial<Endpoint>) =>
        set({
            endpoints: spec.endpoints.map((endpoint, i) =>
                i === index ? { ...endpoint, ...change } : endpoint,
            ),
        });

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t("title")}>
                    {(id) => (
                        <input
                            id={id}
                            dir="auto"
                            value={spec.title}
                            onChange={(event) => set({ title: event.target.value })}
                            placeholder="Shop API"
                            className={FIELD}
                            data-tool-input=""
                        />
                    )}
                </Field>
                <Field label={t("version")}>
                    {(id) => (
                        <input
                            id={id}
                            dir="ltr"
                            value={spec.version}
                            onChange={(event) => set({ version: event.target.value })}
                            className={FIELD}
                        />
                    )}
                </Field>
                <Field label={t("server")}>
                    {(id) => (
                        <input
                            id={id}
                            dir="ltr"
                            type="url"
                            value={spec.server}
                            onChange={(event) => set({ server: event.target.value })}
                            className={FIELD}
                        />
                    )}
                </Field>
                <Field label={t("description")}>
                    {(id) => (
                        <input
                            id={id}
                            dir="auto"
                            value={spec.description}
                            onChange={(event) => set({ description: event.target.value })}
                            className={FIELD}
                        />
                    )}
                </Field>
            </div>

            <section className="flex flex-col gap-3">
                <h2 className="text-xs font-semibold text-muted">{t("endpoints")}</h2>
                {spec.endpoints.map((endpoint, index) => (
                    <fieldset
                        key={index}
                        className="flex flex-col gap-3 rounded-2xl border border-border bg-bg p-4"
                    >
                        <legend className="sr-only">
                            {t("endpoint")} {index + 1}
                        </legend>
                        <div className="grid gap-3 sm:grid-cols-[8rem_1fr_auto]">
                            <Field label={t("method")}>
                                {(id) => (
                                    <select
                                        id={id}
                                        dir="ltr"
                                        value={endpoint.method}
                                        onChange={(event) =>
                                            updateEndpoint(index, {
                                                method: event.target.value as Method,
                                            })
                                        }
                                        className={FIELD}
                                    >
                                        {METHODS.map((method) => (
                                            <option key={method} value={method}>
                                                {method.toUpperCase()}
                                            </option>
                                        ))}
                                    </select>
                                )}
                            </Field>
                            <Field label={t("path")}>
                                {(id) => (
                                    <input
                                        id={id}
                                        dir="ltr"
                                        value={endpoint.path}
                                        onChange={(event) =>
                                            updateEndpoint(index, { path: event.target.value })
                                        }
                                        placeholder="/users/{id}"
                                        className={`${FIELD} font-mono`}
                                    />
                                )}
                            </Field>
                            <div className="flex items-end">
                                <Button
                                    variant="ghost"
                                    className="min-h-11 px-3"
                                    onClick={() =>
                                        set({
                                            endpoints: spec.endpoints.filter((_, i) => i !== index),
                                        })
                                    }
                                >
                                    {t("remove")}
                                </Button>
                            </div>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-2">
                            <Field label={t("summary")}>
                                {(id) => (
                                    <input
                                        id={id}
                                        dir="auto"
                                        value={endpoint.summary}
                                        onChange={(event) =>
                                            updateEndpoint(index, { summary: event.target.value })
                                        }
                                        className={FIELD}
                                    />
                                )}
                            </Field>
                            <Field label={t("tag")}>
                                {(id) => (
                                    <input
                                        id={id}
                                        dir="auto"
                                        value={endpoint.tag}
                                        onChange={(event) =>
                                            updateEndpoint(index, { tag: event.target.value })
                                        }
                                        className={FIELD}
                                    />
                                )}
                            </Field>
                            {endpoint.method !== "get" && endpoint.method !== "delete" && (
                                <Field label={t("request")}>
                                    {(id) => (
                                        <textarea
                                            id={id}
                                            dir="ltr"
                                            rows={4}
                                            value={endpoint.request}
                                            onChange={(event) =>
                                                updateEndpoint(index, {
                                                    request: event.target.value,
                                                })
                                            }
                                            placeholder='{"name": "Sara"}'
                                            spellCheck={false}
                                            className={`${FIELD} resize-y py-2 font-mono`}
                                        />
                                    )}
                                </Field>
                            )}
                            <Field label={t("response")}>
                                {(id) => (
                                    <textarea
                                        id={id}
                                        dir="ltr"
                                        rows={4}
                                        value={endpoint.response}
                                        onChange={(event) =>
                                            updateEndpoint(index, { response: event.target.value })
                                        }
                                        placeholder='{"id": 1, "name": "Sara"}'
                                        spellCheck={false}
                                        className={`${FIELD} resize-y py-2 font-mono`}
                                    />
                                )}
                            </Field>
                        </div>
                    </fieldset>
                ))}
                <div>
                    <Button
                        variant="ghost"
                        className="min-h-9 px-3"
                        onClick={() => set({ endpoints: [...spec.endpoints, blankEndpoint()] })}
                    >
                        + {t("addEndpoint")}
                    </Button>
                </div>
            </section>

            <Segmented<OutputFormat>
                legend={t("format")}
                value={format}
                onChange={setFormat}
                options={[
                    { value: "yaml", label: "YAML" },
                    { value: "json", label: "JSON" },
                ]}
            />
            <Pane
                label="OpenAPI 3.1"
                locale={locale}
                code
                value={output}
                readOnly
                placeholder={t("needTitle")}
                className="min-h-80"
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">{t("note")}</p>
                <Button
                    variant="primary"
                    disabled={output === ""}
                    onClick={() =>
                        downloadBlob(
                            new Blob([output], {
                                type: format === "json" ? "application/json" : "application/yaml",
                            }),
                            `openapi.${format}`,
                        )
                    }
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

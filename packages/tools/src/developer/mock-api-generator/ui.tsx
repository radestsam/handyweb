import { useDeferredValue, useMemo, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Button,
    CopyButton,
    ErrorMessage,
    Pane,
    Segmented,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { METHODS, writeConfig, type Method, type Route, type Target } from "./logic";

const FIELD =
    "min-h-11 w-full min-w-0 rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

const FILES: Record<Target, [string, string]> = {
    msw: ["handlers.js", "text/javascript"],
    "json-server": ["db.json", "application/json"],
};

export default function MockApiGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [routes, setRoutes] = useState<Route[]>([
        {
            method: "GET",
            path: "/users",
            status: 200,
            delay: 0,
            body: '[{"id": 1, "name": "Sara"}]',
        },
        { method: "POST", path: "/users", status: 201, delay: 300, body: '{"id": 2}' },
    ]);
    const [target, setTarget] = useState<Target>("msw");
    const deferred = useDeferredValue(routes);

    const result = useMemo((): ToolResult<string> | null => {
        try {
            return { ok: true, value: writeConfig(deferred, target) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferred, target]);
    const output = result?.ok ? result.value : "";
    const update = (index: number, change: Partial<Route>) =>
        setRoutes(routes.map((route, i) => (i === index ? { ...route, ...change } : route)));

    return (
        <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-3">
                <h2 className="text-xs font-semibold text-muted">{t("routes")}</h2>
                {routes.map((route, index) => (
                    <fieldset
                        key={index}
                        className="flex flex-col gap-2 rounded-2xl border border-border bg-bg p-3"
                    >
                        <legend className="sr-only">
                            {t("route")} {index + 1}
                        </legend>
                        <div className="grid gap-2 sm:grid-cols-[7rem_1fr_6rem_7rem_auto]">
                            <select
                                dir="ltr"
                                value={route.method}
                                onChange={(event) =>
                                    update(index, { method: event.target.value as Method })
                                }
                                aria-label={`${t("method")} ${index + 1}`}
                                className={FIELD}
                            >
                                {METHODS.map((method) => (
                                    <option key={method}>{method}</option>
                                ))}
                            </select>
                            <input
                                dir="ltr"
                                value={route.path}
                                onChange={(event) => update(index, { path: event.target.value })}
                                placeholder="/users/:id"
                                aria-label={`${t("path")} ${index + 1}`}
                                autoComplete="off"
                                spellCheck={false}
                                className={FIELD}
                            />
                            <input
                                type="number"
                                dir="ltr"
                                min={100}
                                max={599}
                                value={route.status}
                                onChange={(event) =>
                                    update(index, { status: Number(event.target.value) || 200 })
                                }
                                aria-label={`${t("status")} ${index + 1}`}
                                className={FIELD}
                            />
                            <input
                                type="number"
                                dir="ltr"
                                min={0}
                                step={100}
                                value={route.delay}
                                onChange={(event) =>
                                    update(index, {
                                        delay: Math.max(0, Number(event.target.value) || 0),
                                    })
                                }
                                aria-label={`${t("delay")} ${index + 1}`}
                                className={FIELD}
                            />
                            <Button
                                variant="ghost"
                                className="min-h-11 px-3"
                                onClick={() => setRoutes(routes.filter((_, i) => i !== index))}
                            >
                                {t("remove")}
                            </Button>
                        </div>
                        <textarea
                            dir="ltr"
                            rows={3}
                            value={route.body}
                            onChange={(event) => update(index, { body: event.target.value })}
                            placeholder='{"id": 1}'
                            aria-label={`${t("body")} ${index + 1}`}
                            spellCheck={false}
                            className={`${FIELD} resize-y py-2`}
                            {...(index === 0 ? { "data-tool-input": "" } : {})}
                        />
                    </fieldset>
                ))}
                <div>
                    <Button
                        variant="ghost"
                        className="min-h-9 px-3"
                        onClick={() =>
                            setRoutes([
                                ...routes,
                                { method: "GET", path: "", status: 200, delay: 0, body: "" },
                            ])
                        }
                    >
                        + {t("addRoute")}
                    </Button>
                </div>
                <p className="text-xs text-muted">{t("columns")}</p>
            </section>
            <Segmented<Target>
                legend={t("target")}
                value={target}
                onChange={setTarget}
                options={[
                    { value: "msw", label: "MSW (handlers.js)" },
                    { value: "json-server", label: "json-server (db.json)" },
                ]}
            />
            <Pane
                label={FILES[target][0]}
                locale={locale}
                code
                value={output}
                readOnly
                className="min-h-72"
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">
                    {target === "msw" ? t("mswNote") : t("jsonServerNote")}
                </p>
                <Button
                    variant="primary"
                    disabled={output === ""}
                    onClick={() =>
                        downloadBlob(
                            new Blob([output], { type: FILES[target][1] }),
                            FILES[target][0],
                        )
                    }
                >
                    {t("download")}
                </Button>
            </div>
        </div>
    );
}

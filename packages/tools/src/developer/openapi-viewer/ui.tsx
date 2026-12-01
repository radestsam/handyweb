import { useDeferredValue, useId, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    ErrorMessage,
    Ltr,
    Pane,
    PaneAction,
    PasteButton,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { filterOperations, summarize, type ApiSummary, type Body, type Operation } from "./logic";

const METHOD_STYLE: Record<string, string> = {
    GET: "bg-primary-soft text-primary-text",
    POST: "bg-surface-2 text-success",
    DELETE: "bg-error-bg text-error",
};

function Bodies({ bodies }: { bodies: Body[] }) {
    return (
        <ul className="flex flex-col gap-1">
            {bodies.map((body) => (
                <li key={body.contentType} className="text-sm">
                    <Ltr as="code" className="font-mono text-xs text-muted">
                        {body.contentType}
                    </Ltr>{" "}
                    <Ltr as="code" className="font-mono break-all">
                        {body.type}
                    </Ltr>
                </li>
            ))}
        </ul>
    );
}

function OperationView({
    operation,
    t,
}: {
    operation: Operation;
    t: (key: keyof typeof strings) => string;
}) {
    return (
        <details className="group rounded-xl border border-border bg-bg">
            <summary className="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                <span
                    className={`w-16 rounded-md px-2 py-0.5 text-center font-mono text-xs font-semibold ${METHOD_STYLE[operation.method] ?? "bg-surface-2 text-text"}`}
                >
                    {operation.method}
                </span>
                <Ltr
                    as="code"
                    className={`font-mono text-sm break-all ${operation.deprecated ? "line-through" : ""}`}
                >
                    {operation.path}
                </Ltr>
                {operation.summary && (
                    <span className="text-sm text-muted">{operation.summary}</span>
                )}
                {operation.deprecated && (
                    <span className="text-xs text-muted">({t("deprecated")})</span>
                )}
            </summary>
            <div className="flex flex-col gap-4 border-t border-border/70 px-4 py-3 text-sm">
                {operation.operationId && (
                    <p>
                        <span className="text-xs text-muted">operationId: </span>
                        <Ltr as="code" className="font-mono">
                            {operation.operationId}
                        </Ltr>
                    </p>
                )}
                {operation.description && (
                    <p className="whitespace-pre-wrap">{operation.description}</p>
                )}
                {operation.parameters.length > 0 && (
                    <div>
                        <h4 className="mb-1 text-xs font-semibold text-muted">{t("parameters")}</h4>
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead className="text-xs text-muted">
                                    <tr>
                                        <th
                                            scope="col"
                                            className="py-1 pe-3 text-start font-semibold"
                                        >
                                            {t("name")}
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-1 pe-3 text-start font-semibold"
                                        >
                                            {t("in")}
                                        </th>
                                        <th
                                            scope="col"
                                            className="py-1 pe-3 text-start font-semibold"
                                        >
                                            {t("type")}
                                        </th>
                                        <th scope="col" className="py-1 text-start font-semibold">
                                            {t("description")}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {operation.parameters.map((parameter) => (
                                        <tr
                                            key={`${parameter.location}-${parameter.name}`}
                                            className="border-t border-border/40"
                                        >
                                            <td className="py-1 pe-3">
                                                <Ltr as="code" className="font-mono">
                                                    {parameter.name}
                                                    {parameter.required ? " *" : ""}
                                                </Ltr>
                                            </td>
                                            <td className="py-1 pe-3 text-muted">
                                                {parameter.location}
                                            </td>
                                            <td className="py-1 pe-3">
                                                <Ltr as="code" className="font-mono">
                                                    {parameter.type}
                                                </Ltr>
                                            </td>
                                            <td className="py-1">{parameter.description}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
                {operation.requestBodies.length > 0 && (
                    <div>
                        <h4 className="mb-1 text-xs font-semibold text-muted">
                            {t("requestBody")}
                        </h4>
                        <Bodies bodies={operation.requestBodies} />
                    </div>
                )}
                {operation.responses.length > 0 && (
                    <div>
                        <h4 className="mb-1 text-xs font-semibold text-muted">{t("responses")}</h4>
                        <ul className="flex flex-col gap-2">
                            {operation.responses.map((response) => (
                                <li key={response.status}>
                                    <Ltr as="code" className="font-mono font-semibold">
                                        {response.status}
                                    </Ltr>{" "}
                                    <span className="text-muted">{response.description}</span>
                                    {response.bodies.length > 0 && (
                                        <Bodies bodies={response.bodies} />
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                )}
            </div>
        </details>
    );
}

export default function OpenApiViewer({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [input, setInput] = useState("");
    const [query, setQuery] = useState("");
    const filterId = useId();
    const deferredInput = useDeferredValue(input);
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const result = useMemo((): ToolResult<ApiSummary> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return { ok: true, value: summarize(deferredInput) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput]);
    const api = result?.ok ? result.value : null;
    const shown = api ? filterOperations(api.operations, query) : [];
    const groups = new Map<string, Operation[]>();
    for (const operation of shown) {
        const tag = operation.tags[0] ?? t("untagged");
        groups.set(tag, [...(groups.get(tag) ?? []), operation]);
    }

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("inputLabel")}
                locale={locale}
                code
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={"openapi: 3.1.0\ninfo: …"}
                className="min-h-48"
                actions={
                    <>
                        <PasteButton locale={locale} onPaste={setInput} />
                        <PaneAction
                            icon="clear"
                            label={UI_STRINGS.clear[locale]}
                            onClick={() => setInput("")}
                            disabled={input === ""}
                        />
                    </>
                }
                data-tool-input=""
            />
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {api && (
                <>
                    <section className="rounded-2xl border border-border bg-bg px-4 py-3">
                        <h2 className="text-lg font-semibold">
                            <bdi>{api.title || t("untitled")}</bdi>{" "}
                            {api.apiVersion && (
                                <span className="text-sm text-muted">v{api.apiVersion}</span>
                            )}
                        </h2>
                        <p className="mt-1 text-xs text-muted">
                            {api.version} · {number.format(api.operations.length)} {t("operations")}{" "}
                            · {number.format(api.schemaCount)} {t("schemas")}
                        </p>
                        {api.description && (
                            <p className="mt-2 text-sm whitespace-pre-wrap">{api.description}</p>
                        )}
                        {api.servers.length > 0 && (
                            <ul className="mt-2 flex flex-col gap-0.5 text-sm">
                                {api.servers.map((server) => (
                                    <li key={server}>
                                        <Ltr as="code" className="font-mono break-all">
                                            {server}
                                        </Ltr>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={filterId} className="text-xs font-semibold text-muted">
                            {t("filter")}
                        </label>
                        <input
                            id={filterId}
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="/users, POST, createUser…"
                            className="min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-4 text-sm text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]"
                        />
                    </div>
                    {shown.length === 0 && <p className="text-sm text-muted">{t("noMatch")}</p>}
                    {[...groups].map(([tag, operations]) => (
                        <section key={tag} className="flex flex-col gap-2">
                            <h3 className="text-sm font-semibold">
                                <bdi>{tag}</bdi>
                            </h3>
                            {operations.map((operation) => (
                                <OperationView
                                    key={`${operation.method} ${operation.path}`}
                                    operation={operation}
                                    t={t}
                                />
                            ))}
                        </section>
                    ))}
                </>
            )}
            <input
                type="hidden"
                readOnly
                value={api ? String(api.operations.length) : ""}
                data-tool-output=""
            />
        </div>
    );
}

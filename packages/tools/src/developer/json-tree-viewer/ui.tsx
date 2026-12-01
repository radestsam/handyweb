import { useDeferredValue, useMemo, useState } from "react";
import type { Locale } from "@handyweb/core";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Button,
    CopyButton,
    ErrorMessage,
    Ltr,
    Pane,
    PaneAction,
    PasteButton,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { kindLabels, strings } from "./i18n";
import {
    containerPaths,
    jsPath,
    jsonPath,
    kindOf,
    parseJson,
    preview,
    stats,
    type JsonStats,
    type PathSegment,
} from "./logic";

/** The children that one container shows before "Show more". */
const PAGE = 200;
/** Above this many nodes, "Expand all" stops at three levels, so the page stays fast. */
const EXPAND_ALL_LIMIT = 50_000;

const KIND_COLORS = {
    string: "text-success",
    number: "text-primary-text",
    boolean: "font-semibold text-text",
    null: "text-muted italic",
} as const;

interface TreeState {
    open: Set<string>;
    toggle: (path: string) => void;
    selected: PathSegment[] | null;
    select: (path: PathSegment[]) => void;
    locale: Locale;
}

function Node({
    name,
    value,
    path,
    state,
}: {
    name: PathSegment | null;
    value: unknown;
    path: PathSegment[];
    state: TreeState;
}) {
    const [shown, setShown] = useState(PAGE);
    const kind = kindOf(value);
    const key = jsonPath(path);
    const t = (k: keyof typeof strings) => strings[k][state.locale];
    const selected = state.selected !== null && jsonPath(state.selected) === key;
    const label =
        name === null ? (
            <Ltr className="font-mono text-muted">$</Ltr>
        ) : (
            <bdi className={typeof name === "number" ? "font-mono text-muted" : "font-mono"}>
                {typeof name === "number" ? name : JSON.stringify(name)}
            </bdi>
        );
    const nameButton = (
        <button
            type="button"
            onClick={() => state.select(path)}
            aria-pressed={selected}
            className={`rounded px-1 text-sm ${selected ? "bg-primary-soft font-semibold" : "hover:bg-surface-2"}`}
        >
            {label}
        </button>
    );

    if (kind !== "object" && kind !== "array") {
        return (
            <li className="flex min-h-8 flex-wrap items-baseline gap-x-2 ps-6">
                {nameButton}
                <span
                    dir="ltr"
                    className={`min-w-0 font-mono text-sm break-all ${KIND_COLORS[kind]}`}
                    title={kindLabels[kind][state.locale]}
                >
                    {preview(value)}
                </span>
            </li>
        );
    }

    const entries: Array<[PathSegment, unknown]> = Array.isArray(value)
        ? value.map((child, index) => [index, child])
        : Object.entries(value as Record<string, unknown>);
    const open = state.open.has(key);
    return (
        <li>
            <div className="flex min-h-8 items-center gap-1">
                <button
                    type="button"
                    onClick={() => state.toggle(key)}
                    aria-expanded={open}
                    aria-label={`${open ? strings.collapseAll[state.locale] : strings.expandAll[state.locale]}: ${key}`}
                    className="grid size-6 shrink-0 place-items-center rounded text-muted hover:bg-surface-2 hover:text-text"
                >
                    <svg
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        className={`size-3.5 transition-transform duration-150 rtl:-scale-x-100 ${open ? "rotate-90 rtl:-rotate-90" : ""}`}
                    >
                        <path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" />
                    </svg>
                </button>
                {nameButton}
                <span className="text-xs text-muted">
                    {kindLabels[kind][state.locale]} ·{" "}
                    {new Intl.NumberFormat(state.locale === "fa" ? "fa-IR" : "en").format(
                        entries.length,
                    )}{" "}
                    {kind === "array" ? t("items") : t("keys")}
                </span>
            </div>
            {open && entries.length > 0 && (
                <ul className="ms-3 border-s border-border/70 ps-1">
                    {entries.slice(0, shown).map(([childName, child]) => (
                        <Node
                            key={String(childName)}
                            name={childName}
                            value={child}
                            path={[...path, childName]}
                            state={state}
                        />
                    ))}
                    {entries.length > shown && (
                        <li className="ps-6 py-1">
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                onClick={() => setShown(shown + PAGE)}
                            >
                                {t("showMore")} ({entries.length - shown})
                            </Button>
                        </li>
                    )}
                </ul>
            )}
        </li>
    );
}

export default function JsonTreeViewer({ locale }: ToolUiProps) {
    const [input, setInput] = useState("");
    const deferredInput = useDeferredValue(input);
    const [open, setOpen] = useState<Set<string>>(new Set(["$"]));
    const [selected, setSelected] = useState<PathSegment[] | null>(null);
    const [source, setSource] = useState<string | null>(null);
    const t = (key: keyof typeof strings) => strings[key][locale];
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const result = useMemo((): ToolResult<{ data: unknown; stats: JsonStats }> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            const data = parseJson(deferredInput);
            return { ok: true, value: { data, stats: stats(data) } };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput]);
    const doc = result?.ok ? result.value : null;

    // A new document opens its first level and clears the selection.
    if (doc && source !== deferredInput) {
        setSource(deferredInput);
        setOpen(new Set(containerPaths(doc.data, 1)));
        setSelected(null);
    }

    const state: TreeState = {
        open,
        toggle: (path) => {
            const next = new Set(open);
            if (next.has(path)) next.delete(path);
            else next.add(path);
            setOpen(next);
        },
        selected,
        select: setSelected,
        locale,
    };

    const summary = doc
        ? `${number.format(doc.stats.nodes)} ${t("nodes")} · ${t("depth")} ${number.format(doc.stats.depth)}`
        : "";

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("inputLabel")}
                locale={locale}
                code
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={UI_STRINGS.inputHere[locale]}
                className="min-h-40"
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
            {doc && (
                <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-2">
                        <h2 className="text-xs font-semibold text-muted">
                            {t("tree")} <span className="font-normal">({summary})</span>
                        </h2>
                        <div className="flex gap-1">
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                onClick={() =>
                                    setOpen(
                                        new Set(
                                            containerPaths(
                                                doc.data,
                                                doc.stats.nodes > EXPAND_ALL_LIMIT
                                                    ? 3
                                                    : doc.stats.depth,
                                            ),
                                        ),
                                    )
                                }
                            >
                                {t("expandAll")}
                            </Button>
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                onClick={() => setOpen(new Set())}
                            >
                                {t("collapseAll")}
                            </Button>
                        </div>
                    </div>
                    {doc.stats.nodes > EXPAND_ALL_LIMIT && (
                        <p className="border-b border-border/70 px-4 py-2 text-xs text-muted">
                            {t("tooMany")}
                        </p>
                    )}
                    <div className="border-b border-border/70 px-4 py-2.5 text-sm">
                        {selected === null ? (
                            <p className="text-xs text-muted">{t("selectHint")}</p>
                        ) : (
                            <dl className="flex flex-col gap-1">
                                {[jsonPath(selected), jsPath(selected)].map((path) => (
                                    <div key={path} className="flex items-center gap-2">
                                        <dt className="sr-only">{t("selected")}</dt>
                                        <dd className="min-w-0 flex-1">
                                            <Ltr as="code" className="font-mono break-all">
                                                {path}
                                            </Ltr>
                                        </dd>
                                        <CopyButton text={path} locale={locale} compact />
                                    </div>
                                ))}
                            </dl>
                        )}
                    </div>
                    <ul className="overflow-x-auto p-3" data-tool-tree="">
                        <Node name={null} value={doc.data} path={[]} state={state} />
                    </ul>
                </section>
            )}
            <input type="hidden" value={summary} readOnly data-tool-output="" />
        </div>
    );
}

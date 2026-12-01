import { useDeferredValue, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Button,
    Checkbox,
    CopyButton,
    ErrorMessage,
    Pane,
    PaneAction,
    PasteButton,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { applyPlan, move, readColumns, type ReadResult } from "./logic";

interface Column {
    source: number;
    name: string;
    keep: boolean;
}

const ICON_BUTTON =
    "grid size-9 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-text disabled:opacity-30";

const FIELD =
    "min-h-10 w-full min-w-0 rounded-lg border border-border bg-surface-2/60 px-3 text-sm text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function CsvColumnManager({ locale }: ToolUiProps) {
    const [input, setInput] = useState("");
    const [header, setHeader] = useState(true);
    const [columns, setColumns] = useState<Column[]>([]);
    const [source, setSource] = useState<string | null>(null);
    const deferredInput = useDeferredValue(input);
    const t = (key: keyof typeof strings) => strings[key][locale];
    const columnWord = strings.column[locale];

    const read = useMemo((): ToolResult<ReadResult> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return {
                ok: true,
                value: readColumns(deferredInput, header, (n) => `${columnWord} ${n}`),
            };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, header, columnWord]);
    const table = read?.ok ? read.value : null;

    // New input columns reset the plan; the same columns keep the edits.
    const signature = table ? `${header}\u0000${table.names.join("\u0000")}` : null;
    if (signature !== source) {
        setSource(signature);
        setColumns(table ? table.names.map((name, source) => ({ source, name, keep: true })) : []);
    }

    const kept = columns.filter((column) => column.keep);
    const output = table && kept.length ? applyPlan(table.rows, kept, header, table.delimiter) : "";
    const update = (index: number, change: Partial<Column>) =>
        setColumns(columns.map((column, i) => (i === index ? { ...column, ...change } : column)));

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("inputLabel")}
                locale={locale}
                code
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={UI_STRINGS.inputHere[locale]}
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
            <Checkbox label={t("header")} checked={header} onChange={setHeader} />
            {read && !read.ok && <ErrorMessage error={read.error} locale={locale} />}
            {table && (
                <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-2">
                        <h2 className="text-xs font-semibold text-muted">{t("columns")}</h2>
                        <div className="flex gap-1">
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                onClick={() =>
                                    setColumns(columns.map((c) => ({ ...c, keep: true })))
                                }
                            >
                                {t("keepAll")}
                            </Button>
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                onClick={() =>
                                    setColumns(columns.map((c) => ({ ...c, keep: false })))
                                }
                            >
                                {t("keepNone")}
                            </Button>
                            <Button
                                variant="ghost"
                                className="min-h-9 px-3"
                                onClick={() => setSource(null)}
                            >
                                {t("reset")}
                            </Button>
                        </div>
                    </div>
                    <ol className="divide-y divide-border/50">
                        {columns.map((column, index) => {
                            const original = table.names[column.source] ?? "";
                            return (
                                <li
                                    key={`${column.source}-${index}`}
                                    className={`flex flex-wrap items-center gap-2 px-3 py-2 ${column.keep ? "" : "opacity-60"}`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={column.keep}
                                        onChange={(event) =>
                                            update(index, { keep: event.target.checked })
                                        }
                                        aria-label={`${t("keep")}: ${original}`}
                                        className="size-[1.125rem] accent-primary"
                                    />
                                    <bdi className="w-32 truncate text-sm" title={original}>
                                        {original}
                                    </bdi>
                                    {header && (
                                        <input
                                            dir="auto"
                                            value={column.name}
                                            onChange={(event) =>
                                                update(index, { name: event.target.value })
                                            }
                                            aria-label={`${t("rename")}: ${original}`}
                                            className={`${FIELD} flex-1 sm:max-w-64`}
                                        />
                                    )}
                                    <div className="ms-auto flex">
                                        <button
                                            type="button"
                                            className={ICON_BUTTON}
                                            disabled={index === 0}
                                            aria-label={`${t("moveUp")}: ${original}`}
                                            title={t("moveUp")}
                                            onClick={() => setColumns(move(columns, index, -1))}
                                        >
                                            ↑
                                        </button>
                                        <button
                                            type="button"
                                            className={ICON_BUTTON}
                                            disabled={index === columns.length - 1}
                                            aria-label={`${t("moveDown")}: ${original}`}
                                            title={t("moveDown")}
                                            onClick={() => setColumns(move(columns, index, 1))}
                                        >
                                            ↓
                                        </button>
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </section>
            )}
            <Pane
                label={t("outputLabel")}
                locale={locale}
                code
                value={output}
                readOnly
                placeholder={UI_STRINGS.outputHere[locale]}
                className="min-h-48"
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

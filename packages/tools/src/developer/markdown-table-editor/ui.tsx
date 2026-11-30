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
import { alignLabels, strings } from "./i18n";
import {
    emptyTable,
    formatMarkdownTable,
    parseMarkdownTable,
    type Align,
    type MarkdownTable,
} from "./logic";

const CELL =
    "w-full min-w-24 bg-transparent px-2 py-1.5 text-sm text-text outline-none focus-visible:bg-surface-2 focus-visible:shadow-[inset_0_0_0_2px_var(--hw-focus)]";
const ICON =
    "grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-text";

export default function MarkdownTableEditor({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [input, setInput] = useState("");
    const [table, setTable] = useState<MarkdownTable>(() => emptyTable(3, 2));
    const [source, setSource] = useState<ToolResult<MarkdownTable> | null>(null);
    const [pad, setPad] = useState(true);
    const deferredInput = useDeferredValue(input);

    const parsed = useMemo((): ToolResult<MarkdownTable> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return { ok: true, value: parseMarkdownTable(deferredInput) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput]);
    // A newly pasted table replaces the grid.
    if (parsed !== source) {
        setSource(parsed);
        if (parsed?.ok) setTable(parsed.value);
    }

    const output = formatMarkdownTable(table, pad);
    const columns = table.header.length;
    const setCell = (row: number, column: number, value: string) =>
        setTable({
            ...table,
            rows: table.rows.map((cells, r) =>
                r === row ? cells.map((cell, c) => (c === column ? value : cell)) : cells,
            ),
        });

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("paste")}
                locale={locale}
                code
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={"| Name | City |\n| --- | --- |\n| Sara | Tehran |"}
                className="min-h-32"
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
            {parsed && !parsed.ok && <ErrorMessage error={parsed.error} locale={locale} />}
            <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 px-4 py-2">
                    <h2 className="text-xs font-semibold text-muted">{t("grid")}</h2>
                    <div className="flex gap-1">
                        <Button
                            variant="ghost"
                            className="min-h-9 px-3"
                            onClick={() =>
                                setTable({
                                    ...table,
                                    rows: [...table.rows, Array<string>(columns).fill("")],
                                })
                            }
                        >
                            + {t("row")}
                        </Button>
                        <Button
                            variant="ghost"
                            className="min-h-9 px-3"
                            onClick={() =>
                                setTable({
                                    header: [...table.header, `${t("column")} ${columns + 1}`],
                                    aligns: [...table.aligns, "none"],
                                    rows: table.rows.map((row) => [...row, ""]),
                                })
                            }
                        >
                            + {t("column")}
                        </Button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                        <thead>
                            <tr className="border-b border-border">
                                <th scope="col" className="w-10">
                                    <span className="sr-only">{t("rowActions")}</span>
                                </th>
                                {table.header.map((cell, c) => (
                                    <th
                                        key={c}
                                        scope="col"
                                        className="border-s border-border/50 p-0 align-top font-normal"
                                    >
                                        <input
                                            dir="auto"
                                            value={cell}
                                            aria-label={`${t("header")} ${c + 1}`}
                                            onChange={(event) =>
                                                setTable({
                                                    ...table,
                                                    header: table.header.map((h, i) =>
                                                        i === c ? event.target.value : h,
                                                    ),
                                                })
                                            }
                                            className={`${CELL} font-semibold`}
                                        />
                                        <div className="flex items-center gap-1 px-1 pb-1">
                                            <select
                                                value={table.aligns[c]}
                                                aria-label={`${t("align")} ${c + 1}`}
                                                onChange={(event) =>
                                                    setTable({
                                                        ...table,
                                                        aligns: table.aligns.map((a, i) =>
                                                            i === c
                                                                ? (event.target.value as Align)
                                                                : a,
                                                        ),
                                                    })
                                                }
                                                className="min-h-8 flex-1 rounded-md border border-border bg-surface-2/60 px-1 text-xs"
                                            >
                                                {(Object.keys(alignLabels) as Align[]).map(
                                                    (align) => (
                                                        <option key={align} value={align}>
                                                            {alignLabels[align][locale]}
                                                        </option>
                                                    ),
                                                )}
                                            </select>
                                            <button
                                                type="button"
                                                className={ICON}
                                                disabled={columns === 1}
                                                aria-label={`${t("deleteColumn")} ${c + 1}`}
                                                onClick={() =>
                                                    setTable({
                                                        header: table.header.filter(
                                                            (_, i) => i !== c,
                                                        ),
                                                        aligns: table.aligns.filter(
                                                            (_, i) => i !== c,
                                                        ),
                                                        rows: table.rows.map((row) =>
                                                            row.filter((_, i) => i !== c),
                                                        ),
                                                    })
                                                }
                                            >
                                                ×
                                            </button>
                                        </div>
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {table.rows.map((row, r) => (
                                <tr key={r} className="border-b border-border/50 last:border-b-0">
                                    <th scope="row" className="px-1">
                                        <button
                                            type="button"
                                            className={ICON}
                                            aria-label={`${t("deleteRow")} ${r + 1}`}
                                            onClick={() =>
                                                setTable({
                                                    ...table,
                                                    rows: table.rows.filter((_, i) => i !== r),
                                                })
                                            }
                                        >
                                            ×
                                        </button>
                                    </th>
                                    {row.map((cell, c) => (
                                        <td key={c} className="border-s border-border/50 p-0">
                                            <input
                                                dir="auto"
                                                value={cell}
                                                aria-label={`${t("cell")} ${r + 1}, ${c + 1}`}
                                                onChange={(event) =>
                                                    setCell(r, c, event.target.value)
                                                }
                                                className={CELL}
                                            />
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>
            <Checkbox label={t("pad")} checked={pad} onChange={setPad} />
            <Pane
                label={`${UI_STRINGS.output[locale]}: Markdown`}
                locale={locale}
                code
                value={output}
                readOnly
                className="min-h-40 whitespace-pre"
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

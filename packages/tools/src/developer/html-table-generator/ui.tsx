import { useId, useState } from "react";
import { Checkbox, CopyButton, Pane, type ToolUiProps } from "@handyweb/core/ui";
import { strings } from "./i18n";
import { buildTable, parseGrid, resize } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";
const CELL =
    "w-full min-w-24 bg-transparent px-2 py-1.5 text-sm text-text outline-none focus-visible:bg-surface-2 focus-visible:shadow-[inset_0_0_0_2px_var(--hw-focus)]";

export default function HtmlTableGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [cells, setCells] = useState<string[][]>(resize([["", ""]], 3, 3));
    const [paste, setPaste] = useState("");
    const [caption, setCaption] = useState("");
    const [className, setClassName] = useState("");
    const [headerRow, setHeaderRow] = useState(true);
    const [headerColumn, setHeaderColumn] = useState(false);
    const [style, setStyle] = useState(false);
    const pasteId = useId();
    const captionId = useId();
    const classId = useId();
    const rowsId = useId();
    const colsId = useId();
    const rows = cells.length;
    const columns = cells[0]?.length ?? 1;
    const filled = cells.some((row) => row.some((cell) => cell.trim() !== ""));
    const output = filled
        ? buildTable({ cells, caption, headerRow, headerColumn, className, style })
        : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
                <label htmlFor={pasteId} className="text-xs font-semibold text-muted">
                    {t("paste")}
                </label>
                <textarea
                    id={pasteId}
                    dir="auto"
                    rows={3}
                    value={paste}
                    onChange={(event) => {
                        setPaste(event.target.value);
                        if (event.target.value.trim() !== "")
                            setCells(parseGrid(event.target.value));
                    }}
                    placeholder={t("pasteHint")}
                    className={`${FIELD} resize-y py-2`}
                    data-tool-input=""
                />
            </div>
            <div className="grid gap-3 sm:grid-cols-4">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={rowsId} className="text-xs font-semibold text-muted">
                        {t("rows")}
                    </label>
                    <input
                        id={rowsId}
                        type="number"
                        dir="ltr"
                        min={1}
                        max={100}
                        value={rows}
                        onChange={(event) =>
                            setCells(
                                resize(
                                    cells,
                                    Math.min(100, Number(event.target.value) || 1),
                                    columns,
                                ),
                            )
                        }
                        className={FIELD}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={colsId} className="text-xs font-semibold text-muted">
                        {t("columns")}
                    </label>
                    <input
                        id={colsId}
                        type="number"
                        dir="ltr"
                        min={1}
                        max={20}
                        value={columns}
                        onChange={(event) =>
                            setCells(
                                resize(cells, rows, Math.min(20, Number(event.target.value) || 1)),
                            )
                        }
                        className={FIELD}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={captionId} className="text-xs font-semibold text-muted">
                        {t("caption")}
                    </label>
                    <input
                        id={captionId}
                        dir="auto"
                        value={caption}
                        onChange={(e) => setCaption(e.target.value)}
                        className={FIELD}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={classId} className="text-xs font-semibold text-muted">
                        {t("className")}
                    </label>
                    <input
                        id={classId}
                        dir="ltr"
                        value={className}
                        onChange={(e) => setClassName(e.target.value)}
                        className={`${FIELD} font-mono`}
                    />
                </div>
            </div>
            <div className="flex flex-wrap gap-x-6">
                <Checkbox label={t("headerRow")} checked={headerRow} onChange={setHeaderRow} />
                <Checkbox
                    label={t("headerColumn")}
                    checked={headerColumn}
                    onChange={setHeaderColumn}
                />
                <Checkbox label={t("style")} checked={style} onChange={setStyle} />
            </div>
            <div className="overflow-x-auto rounded-2xl border border-border bg-bg">
                <table className="w-full border-collapse">
                    <tbody>
                        {cells.map((row, r) => (
                            <tr key={r} className="border-b border-border/50 last:border-b-0">
                                {row.map((cell, c) => (
                                    <td
                                        key={c}
                                        className={`border-s border-border/50 p-0 first:border-s-0 ${(headerRow && r === 0) || (headerColumn && c === 0) ? "bg-surface-2 font-semibold" : ""}`}
                                    >
                                        <input
                                            dir="auto"
                                            value={cell}
                                            aria-label={`${t("cell")} ${r + 1}, ${c + 1}`}
                                            onChange={(event) =>
                                                setCells(
                                                    cells.map((cs, i) =>
                                                        i === r
                                                            ? cs.map((v, j) =>
                                                                  j === c ? event.target.value : v,
                                                              )
                                                            : cs,
                                                    ),
                                                )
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
            <Pane
                label="HTML"
                locale={locale}
                code
                value={output}
                readOnly
                placeholder={t("needCells")}
                className="min-h-64"
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

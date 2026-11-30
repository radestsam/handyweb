import { useDeferredValue, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    Checkbox,
    CopyButton,
    ErrorMessage,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { csvToMarkdown, type Align, type MarkdownTable } from "./logic";

// Markdown alignment is physical (:-- is left on every page), so the preview uses physical classes.
const ALIGN_CLASS = { left: "text-left", center: "text-center", right: "text-right" } as const;

export default function CsvToMarkdown({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [input, setInput] = useState("");
    const [align, setAlign] = useState<Align>("auto");
    const [pad, setPad] = useState(true);
    const [header, setHeader] = useState(true);
    const deferredInput = useDeferredValue(input);

    const result = useMemo((): ToolResult<MarkdownTable> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return { ok: true, value: csvToMarkdown(deferredInput, { align, pad, header }) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, align, pad, header]);
    const table = result?.ok ? result.value : null;
    const output = table?.markdown ?? "";
    // The preview shows the cell text; <br> is shown as a line break.
    const show = (cell: string) => cell.replace(/\\\|/g, "|").split("<br>").join("\n");

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Align>
                    legend={t("align")}
                    value={align}
                    onChange={setAlign}
                    options={[
                        { value: "auto", label: t("auto") },
                        { value: "left", label: t("left") },
                        { value: "center", label: t("center") },
                        { value: "right", label: t("right") },
                        { value: "none", label: t("none") },
                    ]}
                />
                <Checkbox label={t("pad")} checked={pad} onChange={setPad} />
                <Checkbox label={t("header")} checked={header} onChange={setHeader} />
            </div>
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <Pane
                    label={`${UI_STRINGS.input[locale]}: CSV`}
                    locale={locale}
                    code
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder={UI_STRINGS.inputHere[locale]}
                    className="min-h-64"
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
                <Pane
                    label={`${UI_STRINGS.output[locale]}: Markdown`}
                    locale={locale}
                    code
                    value={output}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    className="min-h-64 whitespace-pre"
                    actions={<CopyButton text={output} locale={locale} compact />}
                    data-tool-output=""
                />
            </div>
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {table && (
                <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                    <h2 className="border-b border-border/70 px-4 py-2.5 text-xs font-semibold text-muted">
                        {t("preview")}
                    </h2>
                    <div className="overflow-x-auto p-3">
                        <table className="w-full border-collapse text-sm" dir="auto">
                            <thead>
                                <tr>
                                    {table.rows[0]?.map((cell, c) => (
                                        <th
                                            key={c}
                                            scope="col"
                                            className={`border border-border px-3 py-1.5 font-semibold whitespace-pre-wrap ${ALIGN_CLASS[table.aligns[c] ?? "left"]}`}
                                        >
                                            {show(cell)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {table.rows.slice(1, 201).map((row, r) => (
                                    <tr key={r}>
                                        {row.map((cell, c) => (
                                            <td
                                                key={c}
                                                className={`border border-border px-3 py-1.5 whitespace-pre-wrap ${ALIGN_CLASS[table.aligns[c] ?? "left"]}`}
                                            >
                                                {show(cell)}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </div>
    );
}

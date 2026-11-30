import { useDeferredValue, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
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
import { columnsOf, jsonToHtmlTable } from "./logic";

const CELL = "border border-border px-2 py-1 align-top text-start";
const PREVIEW_ROWS = 200;

/** The same table as React elements, so the preview needs no innerHTML. */
function Preview({
    value,
    nested,
    depth = 0,
}: {
    value: unknown;
    nested: boolean;
    depth?: number;
}) {
    const show = (item: unknown) => {
        if (item === null || item === undefined) return "";
        if (typeof item !== "object") return String(item);
        if (!nested || depth >= 15)
            return <code className="font-mono text-xs">{JSON.stringify(item)}</code>;
        return <Preview value={item} nested={nested} depth={depth + 1} />;
    };
    if (Array.isArray(value)) {
        const keys = columnsOf(value);
        const rows = value.slice(0, PREVIEW_ROWS);
        return (
            <table className="border-collapse text-sm">
                {keys && (
                    <thead>
                        <tr>
                            {keys.map((key) => (
                                <th
                                    key={key}
                                    scope="col"
                                    className={`${CELL} bg-surface-2 font-semibold`}
                                >
                                    {key}
                                </th>
                            ))}
                        </tr>
                    </thead>
                )}
                <tbody>
                    {rows.map((row, r) => (
                        <tr key={r}>
                            {keys ? (
                                keys.map((key) => (
                                    <td key={key} className={CELL}>
                                        {show((row as Record<string, unknown>)[key])}
                                    </td>
                                ))
                            ) : (
                                <td className={CELL}>{show(row)}</td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    }
    if (value !== null && typeof value === "object") {
        return (
            <table className="border-collapse text-sm">
                <tbody>
                    {Object.entries(value).map(([key, item]) => (
                        <tr key={key}>
                            <th scope="row" className={`${CELL} bg-surface-2 font-semibold`}>
                                {key}
                            </th>
                            <td className={CELL}>{show(item)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        );
    }
    return <span>{show(value)}</span>;
}

export default function JsonToHtmlTable({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [input, setInput] = useState("");
    const [nested, setNested] = useState(true);
    const [style, setStyle] = useState(false);
    const deferredInput = useDeferredValue(input);

    const result = useMemo((): ToolResult<{ html: string; data: unknown }> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            const html = jsonToHtmlTable(deferredInput, { nested, style, indent: 2 });
            return { ok: true, value: { html, data: JSON.parse(deferredInput) } };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, nested, style]);
    const output = result?.ok ? result.value.html : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-wrap gap-x-6">
                <Checkbox label={t("nested")} checked={nested} onChange={setNested} />
                <Checkbox label={t("style")} checked={style} onChange={setStyle} />
            </div>
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <Pane
                    label={`${UI_STRINGS.input[locale]}: JSON`}
                    locale={locale}
                    code
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder={UI_STRINGS.inputHere[locale]}
                    className="min-h-72"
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
                    label={`${UI_STRINGS.output[locale]}: HTML`}
                    locale={locale}
                    code
                    value={output}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    className="min-h-72"
                    actions={<CopyButton text={output} locale={locale} compact />}
                    data-tool-output=""
                />
            </div>
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {result?.ok && (
                <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                    <h2 className="border-b border-border/70 px-4 py-2.5 text-xs font-semibold text-muted">
                        {t("preview")}
                    </h2>
                    <div className="overflow-auto p-3" dir="auto">
                        <Preview value={result.value.data} nested={nested} />
                    </div>
                </section>
            )}
        </div>
    );
}

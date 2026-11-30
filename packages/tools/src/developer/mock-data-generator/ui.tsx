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
import { strings, typeLabels } from "./i18n";
import {
    FIELD_TYPES,
    formatRows,
    generateRows,
    MAX_ROWS,
    type DataLanguage,
    type Field,
    type FieldType,
    type Format,
} from "./logic";

const FIELD =
    "min-h-11 w-full min-w-0 rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

const DEFAULT_FIELDS: Field[] = [
    { name: "id", type: "id" },
    { name: "name", type: "fullName" },
    { name: "email", type: "email" },
    { name: "city", type: "city" },
    { name: "created_at", type: "date" },
];

const EXTENSIONS: Record<Format, [string, string]> = {
    json: ["json", "application/json"],
    csv: ["csv", "text/csv;charset=utf-8"],
    sql: ["sql", "application/sql"],
};

function newSeed(): number {
    return crypto.getRandomValues(new Uint32Array(1))[0] as number;
}

export default function MockDataGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [fields, setFields] = useState<Field[]>(DEFAULT_FIELDS);
    const [language, setLanguage] = useState<DataLanguage>(locale);
    const [count, setCount] = useState("10");
    const [seed, setSeed] = useState(1);
    const [format, setFormat] = useState<Format>("json");
    const [table, setTable] = useState("mock_data");
    const countId = useId();
    const seedId = useId();
    const tableId = useId();
    const deferredFields = useDeferredValue(fields);

    const result = useMemo((): ToolResult<string> | null => {
        if (count.trim() === "") return null;
        try {
            const rows = generateRows({
                fields: deferredFields,
                rows: Number(count),
                language,
                seed,
            });
            return { ok: true, value: formatRows(rows, format, table.trim()) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredFields, count, language, seed, format, table]);
    const output = result?.ok ? result.value : "";

    const update = (index: number, change: Partial<Field>) =>
        setFields(fields.map((field, i) => (i === index ? { ...field, ...change } : field)));

    return (
        <div className="flex flex-col gap-6">
            <fieldset className="flex flex-col gap-2">
                <legend className="mb-1 text-xs font-semibold text-muted">{t("fields")}</legend>
                {fields.map((field, index) => {
                    const ranged = field.type === "integer" || field.type === "decimal";
                    return (
                        <div key={index} className="flex flex-wrap items-center gap-2">
                            <input
                                dir="ltr"
                                value={field.name}
                                onChange={(event) => update(index, { name: event.target.value })}
                                aria-label={`${t("fieldName")} ${index + 1}`}
                                placeholder={t("fieldName")}
                                autoComplete="off"
                                spellCheck={false}
                                className={`${FIELD} flex-1 font-mono sm:max-w-48`}
                            />
                            <select
                                value={field.type}
                                onChange={(event) =>
                                    update(index, { type: event.target.value as FieldType })
                                }
                                aria-label={`${t("fieldType")} ${index + 1}`}
                                className={`${FIELD} flex-1 sm:max-w-56`}
                            >
                                {FIELD_TYPES.map((type) => (
                                    <option key={type} value={type}>
                                        {typeLabels[type][locale]}
                                    </option>
                                ))}
                            </select>
                            {ranged && (
                                <>
                                    <input
                                        type="number"
                                        dir="ltr"
                                        value={field.min ?? 0}
                                        onChange={(event) =>
                                            update(index, { min: Number(event.target.value) })
                                        }
                                        aria-label={`${t("min")} ${index + 1}`}
                                        className={`${FIELD} w-24`}
                                    />
                                    <input
                                        type="number"
                                        dir="ltr"
                                        value={field.max ?? 1000}
                                        onChange={(event) =>
                                            update(index, { max: Number(event.target.value) })
                                        }
                                        aria-label={`${t("max")} ${index + 1}`}
                                        className={`${FIELD} w-24`}
                                    />
                                </>
                            )}
                            <button
                                type="button"
                                onClick={() => setFields(fields.filter((_, i) => i !== index))}
                                aria-label={`${t("remove")}: ${field.name || index + 1}`}
                                className="grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-text"
                            >
                                ×
                            </button>
                        </div>
                    );
                })}
                <div>
                    <Button
                        variant="ghost"
                        className="min-h-9 px-3"
                        onClick={() =>
                            setFields([
                                ...fields,
                                { name: `field_${fields.length + 1}`, type: "word" },
                            ])
                        }
                    >
                        + {t("addField")}
                    </Button>
                </div>
            </fieldset>

            <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
                <Segmented<DataLanguage>
                    legend={t("language")}
                    value={language}
                    onChange={setLanguage}
                    options={[
                        { value: "fa", label: t("persian") },
                        { value: "en", label: t("english") },
                    ]}
                />
                <div className="flex w-28 flex-col gap-1.5">
                    <label htmlFor={countId} className="text-xs font-semibold text-muted">
                        {t("rows")}
                    </label>
                    <input
                        id={countId}
                        type="number"
                        dir="ltr"
                        min={1}
                        max={MAX_ROWS}
                        value={count}
                        onChange={(event) => setCount(event.target.value)}
                        className={FIELD}
                        data-tool-input=""
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={seedId} className="text-xs font-semibold text-muted">
                        {t("seed")}
                    </label>
                    <div className="flex gap-2">
                        <input
                            id={seedId}
                            type="number"
                            dir="ltr"
                            value={seed}
                            onChange={(event) => setSeed(Number(event.target.value) >>> 0)}
                            className={`${FIELD} w-36`}
                        />
                        <Button onClick={() => setSeed(newSeed())}>{t("newData")}</Button>
                    </div>
                </div>
            </div>

            <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
                <Segmented<Format>
                    legend={t("format")}
                    value={format}
                    onChange={setFormat}
                    options={[
                        { value: "json", label: "JSON" },
                        { value: "csv", label: "CSV" },
                        { value: "sql", label: "SQL" },
                    ]}
                />
                {format === "sql" && (
                    <div className="flex w-48 flex-col gap-1.5">
                        <label htmlFor={tableId} className="text-xs font-semibold text-muted">
                            {t("table")}
                        </label>
                        <input
                            id={tableId}
                            dir="ltr"
                            value={table}
                            onChange={(event) => setTable(event.target.value)}
                            autoComplete="off"
                            spellCheck={false}
                            className={`${FIELD} font-mono`}
                        />
                    </div>
                )}
            </div>

            <Pane
                label={UI_STRINGS.output[locale]}
                locale={locale}
                code
                value={output}
                readOnly
                placeholder={UI_STRINGS.outputHere[locale]}
                className="min-h-72"
                actions={
                    <>
                        <CopyButton text={output} locale={locale} compact />
                    </>
                }
                data-tool-output=""
            />
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted">{t("note")}</p>
                <Button
                    variant="primary"
                    disabled={output === ""}
                    onClick={() => {
                        const [extension, type] = EXTENSIONS[format];
                        const bom = format === "csv" ? [new Uint8Array([0xef, 0xbb, 0xbf])] : [];
                        downloadBlob(
                            new Blob([...bom, output], { type }),
                            `mock-data.${extension}`,
                        );
                    }}
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

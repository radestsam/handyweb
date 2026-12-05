import { useId, useState } from "react";
import { CopyButton, Pane, type ToolUiProps } from "@handyweb/core/ui";
import { availabilityLabels, fieldLabels, strings, typeLabels, warningLabels } from "./i18n";
import {
    FIELDS,
    SCHEMA_TYPES,
    buildSchema,
    checkSchema,
    toScript,
    type FieldDef,
    type SchemaType,
    type Values,
} from "./logic";

const FIELD =
    "w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

const LTR_KINDS = new Set(["url", "urls", "date", "price"]);

function FieldInput({
    def,
    locale,
    value,
    onChange,
    first,
}: {
    def: FieldDef;
    locale: ToolUiProps["locale"];
    value: string;
    onChange: (value: string) => void;
    first: boolean;
}) {
    const id = useId();
    const label = fieldLabels[def.key]?.[locale] ?? def.key;
    const dir = LTR_KINDS.has(def.kind) ? "ltr" : "auto";
    const multi = def.kind === "textarea" || def.kind === "urls";
    return (
        <div className={`flex flex-col gap-1.5 ${multi ? "sm:col-span-2" : ""}`}>
            <label htmlFor={id} className="text-xs font-semibold text-muted">
                {label}
                {def.required ? ` ${strings.requiredMark[locale]}` : ""}
            </label>
            {def.kind === "choice" ? (
                <select
                    id={id}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    className={`${FIELD} min-h-11`}
                >
                    <option value=""></option>
                    {(def.options ?? []).map((option) => (
                        <option key={option} value={option}>
                            {availabilityLabels[option]?.[locale] ?? option}
                        </option>
                    ))}
                </select>
            ) : multi ? (
                <textarea
                    id={id}
                    dir={dir}
                    rows={def.key === "faq" || def.key === "crumbs" ? 6 : 3}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    spellCheck={false}
                    className={`${FIELD} resize-y py-2 ${dir === "ltr" ? "font-mono" : ""}`}
                    {...(first ? { "data-tool-input": "" } : {})}
                />
            ) : (
                <input
                    id={id}
                    dir={dir}
                    value={value}
                    onChange={(event) => onChange(event.target.value)}
                    autoComplete="off"
                    className={`${FIELD} min-h-11 ${dir === "ltr" ? "font-mono" : ""}`}
                    {...(first ? { "data-tool-input": "" } : {})}
                />
            )}
        </div>
    );
}

export default function SchemaMarkupGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const typeId = useId();
    const [type, setType] = useState<SchemaType>("Organization");
    const [values, setValues] = useState<Values>({});
    const defs = FIELDS[type];
    const warnings = checkSchema(type, values);
    const blocked = defs.some((def) => def.required && (values[def.key] ?? "").trim() === "");
    const script = blocked ? "" : toScript(buildSchema(type, values));
    const labelOf = (key: string) => fieldLabels[key]?.[locale] ?? key;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-1.5">
                <label htmlFor={typeId} className="text-xs font-semibold text-muted">
                    {t("type")}
                </label>
                <select
                    id={typeId}
                    value={type}
                    onChange={(event) => setType(event.target.value as SchemaType)}
                    className={`${FIELD} min-h-11 sm:w-72`}
                >
                    {SCHEMA_TYPES.map((item) => (
                        <option key={item} value={item}>
                            {typeLabels[item][locale]}
                        </option>
                    ))}
                </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-2" key={type}>
                {defs.map((def, index) => (
                    <FieldInput
                        key={def.key}
                        def={def}
                        locale={locale}
                        value={values[def.key] ?? ""}
                        onChange={(next) => setValues({ ...values, [def.key]: next })}
                        first={index === 0}
                    />
                ))}
            </div>
            {warnings.length > 0 && (
                <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                    {warnings.map((warning) => (
                        <li key={`${warning.code}-${warning.field}`}>
                            {warningLabels[warning.code][locale]} {labelOf(warning.field)}
                        </li>
                    ))}
                </ul>
            )}
            <Pane
                label={t("output")}
                locale={locale}
                code
                value={script}
                readOnly
                stats={false}
                placeholder={t("needFields")}
                className="min-h-64"
                actions={<CopyButton text={script} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

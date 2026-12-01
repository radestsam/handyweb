import { useId, useState } from "react";
import { downloadBlob, formatBytes } from "@handyweb/core/files";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    Checkbox,
    ErrorMessage,
    FileDrop,
    Ltr,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { openPdf } from "../shared/pdflib";
import { strings } from "./i18n";
import {
    fillForm,
    filledName,
    MAX_FILE_BYTES,
    readForm,
    type FieldInfo,
    type FieldValue,
    type FormInfo,
} from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

/** The value that a field has before the user changes it. */
function startValue(field: FieldInfo): FieldValue {
    switch (field.kind) {
        case "text":
            return field.value;
        case "checkbox":
            return field.checked;
        case "choice":
            return field.value;
        case "list":
            return field.values;
    }
}

export default function PdfFormFiller({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const prefix = useId();
    const [file, setFile] = useState<File | null>(null);
    const [bytes, setBytes] = useState<Uint8Array | null>(null);
    const [info, setInfo] = useState<FormInfo | null>(null);
    const [values, setValues] = useState<Record<string, FieldValue>>({});
    const [flatten, setFlatten] = useState(false);
    const [reading, setReading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{ blob: Blob; name: string } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    const reset = () => {
        setFile(null);
        setBytes(null);
        setInfo(null);
        setValues({});
        setResult(null);
        setError(null);
    };

    const open = async (picked: File) => {
        reset();
        if (picked.size > MAX_FILE_BYTES) {
            setError({ code: "too-large", message: strings.tooLarge });
            return;
        }
        setReading(true);
        try {
            const data = new Uint8Array(await picked.arrayBuffer());
            await openPdf(data);
            const form = await readForm(data);
            setValues(Object.fromEntries(form.fields.map((f) => [f.name, startValue(f)])));
            setInfo(form);
            setFile(picked);
            setBytes(data);
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setReading(false);
        }
    };

    const apply = async () => {
        if (!file || !bytes) return;
        setBusy(true);
        setError(null);
        setResult(null);
        try {
            const output = await fillForm(bytes, values, flatten);
            setResult({
                blob: new Blob([output as Uint8Array<ArrayBuffer>], { type: "application/pdf" }),
                name: filledName(file.name),
            });
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    const set = (name: string, value: FieldValue) => {
        setValues((current) => ({ ...current, [name]: value }));
        setResult(null);
    };
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    if (!file || !bytes || !info)
        return (
            <div className="flex flex-col gap-5">
                {reading ? (
                    <p className="text-sm text-muted">{t("reading")}</p>
                ) : (
                    <FileDrop
                        locale={locale}
                        accept="application/pdf,.pdf"
                        onFile={(picked) => void open(picked)}
                    />
                )}
                {error && <ErrorMessage error={error} locale={locale} />}
                <p className="text-xs text-muted">{t("note")}</p>
            </div>
        );

    const label = (field: FieldInfo, id: string) => (
        <label htmlFor={id} className="text-xs font-semibold text-muted">
            <Ltr>{field.name}</Ltr>
            {field.readOnly && <span> ({t("readOnly")})</span>}
        </label>
    );

    const renderField = (field: FieldInfo, index: number) => {
        const id = `${prefix}-${index}`;
        const value = values[field.name];
        const disabled = field.readOnly || busy;
        if (field.kind === "text") {
            const shared = {
                id,
                dir: "auto" as const,
                disabled,
                maxLength: field.maxLength ?? undefined,
                value: typeof value === "string" ? value : "",
                className: FIELD,
            };
            return (
                <div key={field.name} className="flex flex-col gap-1.5">
                    {label(field, id)}
                    {field.multiline ? (
                        <textarea
                            {...shared}
                            rows={4}
                            onChange={(event) => set(field.name, event.target.value)}
                        />
                    ) : (
                        <input
                            {...shared}
                            type="text"
                            autoComplete="off"
                            onChange={(event) => set(field.name, event.target.value)}
                        />
                    )}
                </div>
            );
        }
        if (field.kind === "checkbox")
            return (
                <fieldset key={field.name} disabled={disabled} className="min-w-0">
                    <Checkbox
                        label={`${field.name}${field.readOnly ? ` (${t("readOnly")})` : ""}`}
                        checked={value === true}
                        onChange={(checked) => set(field.name, checked)}
                    />
                </fieldset>
            );
        if (field.kind === "choice")
            return (
                <div key={field.name} className="flex flex-col gap-1.5">
                    {label(field, id)}
                    <select
                        id={id}
                        disabled={disabled}
                        value={typeof value === "string" ? value : ""}
                        onChange={(event) => set(field.name, event.target.value)}
                        className={FIELD}
                    >
                        <option value="">{t("noChoice")}</option>
                        {field.options.map((option) => (
                            <option key={option} value={option}>
                                {option}
                            </option>
                        ))}
                    </select>
                </div>
            );
        return (
            <div key={field.name} className="flex flex-col gap-1.5">
                {label(field, id)}
                <select
                    id={id}
                    multiple
                    disabled={disabled}
                    value={Array.isArray(value) ? value : []}
                    onChange={(event) =>
                        set(
                            field.name,
                            Array.from(event.target.selectedOptions, (option) => option.value),
                        )
                    }
                    className={FIELD}
                >
                    {field.options.map((option) => (
                        <option key={option} value={option}>
                            {option}
                        </option>
                    ))}
                </select>
            </div>
        );
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
                <div className="min-w-0 flex-1 text-sm">
                    <Ltr className="block truncate font-semibold">{file.name}</Ltr>
                    <span className="text-xs text-muted tabular-nums">
                        {number.format(info.pages)} {t("pages")} ·{" "}
                        {number.format(info.fields.length)} {t("fields")} ·{" "}
                        {formatBytes(file.size, locale)}
                    </span>
                </div>
                <Button onClick={reset} disabled={busy}>
                    {t("another")}
                </Button>
            </div>

            {info.fields.length === 0 ? (
                <p className="text-sm" role="status" data-tool-no-fields="">
                    {t("none")}
                </p>
            ) : (
                <>
                    <div className="flex flex-col gap-4">{info.fields.map(renderField)}</div>
                    {info.truncated && <p className="text-xs text-muted">{t("truncated")}</p>}
                    {info.skipped > 0 && <p className="text-xs text-muted">{t("skipped")}</p>}
                    <Checkbox
                        label={t("flatten")}
                        checked={flatten}
                        onChange={(checked) => {
                            setFlatten(checked);
                            setResult(null);
                        }}
                    />
                    <Button
                        variant="primary"
                        className="w-fit"
                        onClick={() => void apply()}
                        disabled={busy}
                        data-tool-run=""
                    >
                        {busy ? UI_STRINGS.working[locale] : t("apply")}
                    </Button>
                </>
            )}
            {error && <ErrorMessage error={error} locale={locale} />}

            {result && (
                <section
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-bg p-4 text-sm"
                    aria-label={t("result")}
                >
                    <div className="min-w-0">
                        <Ltr className="block truncate font-semibold">{result.name}</Ltr>
                        <span className="text-xs text-muted tabular-nums">
                            {formatBytes(result.blob.size, locale)}
                        </span>
                    </div>
                    <Button
                        variant="primary"
                        onClick={() => downloadBlob(result.blob, result.name)}
                    >
                        {UI_STRINGS.download[locale]}
                    </Button>
                </section>
            )}
            <p className="text-xs text-muted">{t("note")}</p>
            <input
                type="hidden"
                value={result ? String(result.blob.size) : ""}
                readOnly
                data-tool-output=""
            />
        </div>
    );
}

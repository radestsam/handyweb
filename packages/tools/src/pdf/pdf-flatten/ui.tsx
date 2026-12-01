import { useState } from "react";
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
import { strings } from "./i18n";
import {
    flattenedName,
    flattenPdf,
    MAX_FILE_BYTES,
    readFlattenInfo,
    type FlattenInfo,
} from "./logic";

export default function PdfFlatten({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [file, setFile] = useState<File | null>(null);
    const [bytes, setBytes] = useState<Uint8Array | null>(null);
    const [info, setInfo] = useState<FlattenInfo | null>(null);
    const [forms, setForms] = useState(true);
    const [annotations, setAnnotations] = useState(true);
    const [reading, setReading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{
        blob: Blob;
        name: string;
        fields: number;
        annotations: number;
    } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    const reset = () => {
        setFile(null);
        setBytes(null);
        setInfo(null);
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
            setInfo(await readFlattenInfo(data));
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
        if (!forms && !annotations) {
            setError({ code: "invalid-input", message: strings.needChoice });
            return;
        }
        setBusy(true);
        setError(null);
        setResult(null);
        try {
            const output = await flattenPdf(bytes, { forms, annotations });
            setResult({
                blob: new Blob([output.bytes as Uint8Array<ArrayBuffer>], {
                    type: "application/pdf",
                }),
                name: flattenedName(file.name),
                fields: output.fields,
                annotations: output.annotations,
            });
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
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

    const nothing = info.fields === 0 && info.annotations === 0;

    return (
        <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
                <div className="min-w-0 flex-1 text-sm">
                    <Ltr className="block truncate font-semibold">{file.name}</Ltr>
                    <span className="text-xs text-muted tabular-nums">
                        {number.format(info.pages)} {t("pages")} · {formatBytes(file.size, locale)}
                    </span>
                </div>
                <Button onClick={reset} disabled={busy}>
                    {t("another")}
                </Button>
            </div>

            <ul className="text-sm tabular-nums" data-tool-info="">
                <li>
                    {number.format(info.fields)} {t("fieldsLabel")}
                </li>
                <li>
                    {number.format(info.annotations)} {t("annotationsLabel")}
                </li>
            </ul>

            {nothing ? (
                <p className="text-sm" role="status">
                    {t("nothing")}
                </p>
            ) : (
                <>
                    <div className="flex flex-col gap-1">
                        <Checkbox
                            label={t("forms")}
                            checked={forms}
                            onChange={(checked) => {
                                setForms(checked);
                                setResult(null);
                            }}
                        />
                        <Checkbox
                            label={t("annotations")}
                            checked={annotations}
                            onChange={(checked) => {
                                setAnnotations(checked);
                                setResult(null);
                            }}
                        />
                    </div>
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
                            {formatBytes(result.blob.size, locale)} · {t("done")}:{" "}
                            {number.format(result.fields)} {t("fieldsLabel")},{" "}
                            {number.format(result.annotations)} {t("annotationsLabel")}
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

import { useState } from "react";
import { downloadBlob, formatBytes } from "@handyweb/core/files";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    CopyButton,
    ErrorMessage,
    FileDrop,
    Ltr,
    Pane,
    Segmented,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { docxToMarkdown, MAX_FILE_BYTES, markdownName, type Converted, type Images } from "./logic";

export default function DocxToMarkdown({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [file, setFile] = useState<File | null>(null);
    const [bytes, setBytes] = useState<Uint8Array | null>(null);
    const [images, setImages] = useState<Images>("skip");
    const [result, setResult] = useState<Converted | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<ToolError | null>(null);

    const reset = () => {
        setFile(null);
        setBytes(null);
        setResult(null);
        setError(null);
    };

    const open = async (picked: File) => {
        reset();
        if (picked.size > MAX_FILE_BYTES) {
            setError({ code: "too-large", message: strings.tooLarge });
            return;
        }
        setBusy(true);
        try {
            const data = new Uint8Array(await picked.arrayBuffer());
            setResult(await docxToMarkdown(data, images));
            setFile(picked);
            setBytes(data);
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    // The picture setting changes the output, so the file is converted again.
    const changeImages = async (value: Images) => {
        setImages(value);
        if (!bytes) return;
        setBusy(true);
        try {
            setResult(await docxToMarkdown(bytes, value));
            setError(null);
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    if (!file || !result)
        return (
            <div className="flex flex-col gap-5">
                {busy ? (
                    <p className="text-sm text-muted">{t("reading")}</p>
                ) : (
                    <FileDrop
                        locale={locale}
                        accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onFile={(picked) => void open(picked)}
                    />
                )}
                {error && <ErrorMessage error={error} locale={locale} />}
                <p className="text-xs text-muted">{t("note")}</p>
            </div>
        );

    return (
        <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
                <div className="min-w-0 flex-1 text-sm">
                    <Ltr className="block truncate font-semibold">{file.name}</Ltr>
                    <span className="text-xs text-muted tabular-nums">
                        {formatBytes(file.size, locale)}
                        {result.images > 0 &&
                            ` · ${number.format(result.images)} ${t("picturesFound")}`}
                    </span>
                </div>
                <Button onClick={reset} disabled={busy}>
                    {t("another")}
                </Button>
            </div>
            <Segmented<Images>
                legend={t("images")}
                value={images}
                onChange={(value) => void changeImages(value)}
                options={[
                    { value: "skip", label: t("skip") },
                    { value: "embed", label: t("embed") },
                ]}
            />
            {error && <ErrorMessage error={error} locale={locale} />}
            {result.markdown === "" ? (
                <p
                    role="note"
                    className="rounded-2xl border border-primary/40 bg-primary-soft px-4 py-3 text-sm"
                >
                    {t("empty")}
                </p>
            ) : (
                <>
                    <Pane
                        label={t("markdown")}
                        locale={locale}
                        value={result.markdown}
                        readOnly
                        dir="auto"
                        rows={16}
                        actions={<CopyButton text={result.markdown} locale={locale} compact />}
                        data-tool-output=""
                    />
                    <Button
                        variant="primary"
                        className="w-fit"
                        onClick={() =>
                            downloadBlob(
                                new Blob([result.markdown], {
                                    type: "text/markdown;charset=utf-8",
                                }),
                                markdownName(file.name),
                            )
                        }
                    >
                        {t("download")}
                    </Button>
                </>
            )}
            {result.warnings > 0 && (
                <p className="text-xs text-muted tabular-nums">
                    {number.format(result.warnings)} {t("warnings")}
                </p>
            )}
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

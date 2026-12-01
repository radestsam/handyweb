import { useState } from "react";
import { downloadBlob, formatBytes } from "@handyweb/core/files";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    ErrorMessage,
    Ltr,
    Pane,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { docxName, markdownToDocx, MAX_CHARS, type Direction } from "./logic";

const DOCX_TYPE = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

export default function MarkdownToDocx({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [text, setText] = useState("");
    const [direction, setDirection] = useState<Direction>("auto");
    const [busy, setBusy] = useState(false);
    const [result, setResult] = useState<{ blob: Blob; name: string; images: number } | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const apply = async () => {
        setBusy(true);
        setError(null);
        setResult(null);
        try {
            const docx = await markdownToDocx(text, direction);
            // The name comes from the first heading, when the text has one.
            const heading = /^#{1,6}[ \t]+(.+?)[ \t#]*$/m.exec(text)?.[1];
            setResult({
                blob: new Blob([docx.bytes as Uint8Array<ArrayBuffer>], { type: DOCX_TYPE }),
                name: docxName(heading),
                images: docx.images,
            });
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="flex flex-col gap-5">
            <Pane
                label={t("markdown")}
                locale={locale}
                value={text}
                rows={14}
                maxLength={MAX_CHARS}
                placeholder={t("placeholder")}
                onChange={(event) => {
                    setText(event.target.value);
                    setResult(null);
                }}
                data-tool-input=""
            />
            <Segmented<Direction>
                legend={t("direction")}
                value={direction}
                onChange={(value) => {
                    setDirection(value);
                    setResult(null);
                }}
                options={[
                    { value: "auto", label: t("auto") },
                    { value: "rtl", label: t("rtl") },
                    { value: "ltr", label: t("ltr") },
                ]}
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
                            {result.images > 0 &&
                                ` · ${number.format(result.images)} ${t("images")}`}
                        </span>
                    </div>
                    <Button
                        variant="primary"
                        onClick={() => downloadBlob(result.blob, result.name)}
                    >
                        {t("download")}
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

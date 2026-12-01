import { useState } from "react";
import { downloadBlob, formatBytes } from "@handyweb/core/files";
import { standardError, toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    Checkbox,
    ErrorMessage,
    FileDrop,
    Ltr,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { createZip, extractItem, listZip, type ZipItem } from "./logic";

type Mode = "extract" | "create";

/** The largest ZIP to open, and the most data to put in a new ZIP. */
const MAX_BYTES = 500_000_000;

function baseName(path: string): string {
    return path.slice(path.lastIndexOf("/") + 1) || "file";
}

export default function ZipTool({ locale, presetOptions }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [mode, setMode] = useState<Mode>(
        presetOptions?.["mode"] === "create" ? "create" : "extract",
    );
    const [error, setError] = useState<ToolError | null>(null);
    const [busy, setBusy] = useState(false);
    // Extract
    const [archive, setArchive] = useState<{
        name: string;
        bytes: Uint8Array;
        items: ZipItem[];
    } | null>(null);
    // Create
    const [files, setFiles] = useState<File[]>([]);
    const [compress, setCompress] = useState(true);
    const [made, setMade] = useState<number | null>(null);
    const date = new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en", {
        dateStyle: "medium",
        timeStyle: "short",
    });
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    const open = async (file: File) => {
        setError(null);
        setArchive(null);
        if (file.size > MAX_BYTES) {
            setError(standardError("too-large"));
            return;
        }
        try {
            const bytes = new Uint8Array(await file.arrayBuffer());
            setArchive({ name: file.name, bytes, items: listZip(bytes) });
        } catch (caught) {
            setError(toToolError(caught));
        }
    };

    const save = async (item: ZipItem) => {
        if (!archive) return;
        setError(null);
        try {
            const data = await extractItem(archive.bytes, item);
            downloadBlob(new Blob([data as BlobPart]), baseName(item.name));
        } catch (caught) {
            setError(toToolError(caught));
        }
    };

    const make = async () => {
        setError(null);
        setMade(null);
        const total = files.reduce((sum, file) => sum + file.size, 0);
        if (total > MAX_BYTES) {
            setError(standardError("too-large"));
            return;
        }
        setBusy(true);
        try {
            const entries = await Promise.all(
                files.map(async (file) => ({
                    name: file.webkitRelativePath || file.name,
                    data: new Uint8Array(await file.arrayBuffer()),
                    modified: new Date(file.lastModified || Date.now()),
                })),
            );
            const zip = await createZip(entries, compress);
            setMade(zip.length);
            downloadBlob(new Blob([zip as BlobPart], { type: "application/zip" }), "archive.zip");
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    const items = archive?.items ?? [];
    const fileItems = items.filter((item) => !item.directory);

    return (
        <div className="flex flex-col gap-6">
            <Segmented<Mode>
                legend={t("mode")}
                value={mode}
                onChange={(next) => {
                    setMode(next);
                    setError(null);
                }}
                options={[
                    { value: "extract", label: t("extract") },
                    { value: "create", label: t("create") },
                ]}
            />

            {mode === "extract" ? (
                <>
                    <FileDrop
                        locale={locale}
                        accept=".zip,application/zip,application/x-zip-compressed"
                        hint={t("zipHint")}
                        onFile={(file) => void open(file)}
                    />
                    {archive && (
                        <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                            <h2 className="border-b border-border/70 px-4 py-2.5 text-xs font-semibold text-muted">
                                <bdi>{archive.name}</bdi> · {number.format(fileItems.length)}{" "}
                                {t("files")} ·{" "}
                                {formatBytes(
                                    fileItems.reduce((sum, item) => sum + item.size, 0),
                                    locale,
                                )}
                            </h2>
                            <ul className="max-h-[32rem] divide-y divide-border/50 overflow-auto">
                                {items.map((item, index) => (
                                    <li
                                        key={index}
                                        className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 text-sm"
                                    >
                                        <span className="min-w-0 flex-1 break-all">
                                            <bdi className="font-mono">{item.name || "/"}</bdi>
                                            {item.encrypted && (
                                                <span className="ms-2 text-xs text-muted">
                                                    ({t("encrypted")})
                                                </span>
                                            )}
                                        </span>
                                        {!item.directory && (
                                            <>
                                                <span className="text-xs text-muted tabular-nums">
                                                    {formatBytes(item.size, locale)}
                                                </span>
                                                {item.date && (
                                                    <span className="text-xs text-muted">
                                                        {date.format(item.date)}
                                                    </span>
                                                )}
                                                <Button
                                                    variant="ghost"
                                                    className="min-h-9 px-3"
                                                    disabled={item.encrypted}
                                                    onClick={() => void save(item)}
                                                    aria-label={`${UI_STRINGS.download[locale]}: ${item.name}`}
                                                >
                                                    {UI_STRINGS.download[locale]}
                                                </Button>
                                            </>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </>
            ) : (
                <>
                    <FileDrop
                        locale={locale}
                        hint={t("filesHint")}
                        onFiles={(picked) => {
                            setFiles([...files, ...picked]);
                            setMade(null);
                        }}
                    />
                    {files.length > 0 && (
                        <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                            <h2 className="border-b border-border/70 px-4 py-2.5 text-xs font-semibold text-muted">
                                {number.format(files.length)} {t("files")} ·{" "}
                                {formatBytes(
                                    files.reduce((sum, file) => sum + file.size, 0),
                                    locale,
                                )}
                            </h2>
                            <ul className="max-h-80 divide-y divide-border/50 overflow-auto">
                                {files.map((file, index) => (
                                    <li
                                        key={index}
                                        className="flex items-center gap-3 px-4 py-1.5 text-sm"
                                    >
                                        <bdi className="min-w-0 flex-1 truncate font-mono">
                                            {file.name}
                                        </bdi>
                                        <span className="text-xs text-muted tabular-nums">
                                            {formatBytes(file.size, locale)}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setFiles(files.filter((_, i) => i !== index));
                                                setMade(null);
                                            }}
                                            aria-label={`${t("remove")}: ${file.name}`}
                                            className="grid size-9 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-text"
                                        >
                                            ×
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                    <div className="flex flex-wrap items-center gap-4">
                        <Checkbox label={t("compress")} checked={compress} onChange={setCompress} />
                        <Button
                            variant="primary"
                            disabled={files.length === 0 || busy}
                            onClick={() => void make()}
                            data-tool-run=""
                        >
                            {busy ? UI_STRINGS.working[locale] : t("makeZip")}
                        </Button>
                        {made !== null && (
                            <span className="text-sm text-muted">
                                archive.zip · <Ltr>{formatBytes(made, locale)}</Ltr>
                            </span>
                        )}
                    </div>
                </>
            )}
            {error && <ErrorMessage error={error} locale={locale} />}
            <p className="text-xs text-muted">{t("note")}</p>
            <input
                type="hidden"
                readOnly
                value={
                    mode === "extract"
                        ? archive
                            ? String(fileItems.length)
                            : ""
                        : made === null
                          ? ""
                          : String(made)
                }
                data-tool-output=""
            />
        </div>
    );
}

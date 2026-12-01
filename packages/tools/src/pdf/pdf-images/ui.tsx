import { useEffect, useRef, useState } from "react";
import { downloadBlob, formatBytes, makeZip, ObjectUrls } from "@handyweb/core/files";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    Checkbox,
    ErrorMessage,
    FileDrop,
    Ltr,
    Progress,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { imageBlob } from "./encode";
import { strings } from "./i18n";
import { extractImages, imageName, MAX_FILE_BYTES, zipName, type ExtractResult } from "./logic";

interface Made {
    name: string;
    blob: Blob;
    url: string;
    width: number;
    height: number;
    pages: number[];
}

export default function PdfImages({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const urls = useRef(new ObjectUrls());
    const run = useRef(0);
    const [file, setFile] = useState<File | null>(null);
    const [bytes, setBytes] = useState<Uint8Array | null>(null);
    const [skipSmall, setSkipSmall] = useState(true);
    const [reading, setReading] = useState(false);
    const [busy, setBusy] = useState(false);
    const [progress, setProgress] = useState({ completed: 0, total: 0 });
    const [made, setMade] = useState<Made[] | null>(null);
    const [info, setInfo] = useState<Pick<ExtractResult, "skipped" | "truncated"> | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    useEffect(() => {
        const store = urls.current;
        const counter = run;
        return () => {
            counter.current++;
            store.revokeAll();
        };
    }, []);

    const clear = () => {
        run.current++;
        urls.current.revokeAll();
        setMade(null);
        setInfo(null);
        setError(null);
    };

    const reset = () => {
        clear();
        setFile(null);
        setBytes(null);
    };

    const open = async (picked: File) => {
        reset();
        if (picked.size > MAX_FILE_BYTES) {
            setError({ code: "too-large", message: strings.tooLarge });
            return;
        }
        setReading(true);
        try {
            setBytes(new Uint8Array(await picked.arrayBuffer()));
            setFile(picked);
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setReading(false);
        }
    };

    const extract = async () => {
        if (!bytes) return;
        clear();
        const id = run.current;
        setBusy(true);
        try {
            const result = await extractImages(bytes, { skipSmall });
            const list: Made[] = [];
            setProgress({ completed: 0, total: result.images.length });
            for (const [index, image] of result.images.entries()) {
                if (run.current !== id) return;
                const blob = await imageBlob(image);
                list.push({
                    name: imageName(image, index),
                    blob,
                    url: urls.current.create(blob),
                    width: image.width,
                    height: image.height,
                    pages: image.pages,
                });
                setProgress({ completed: index + 1, total: result.images.length });
            }
            setMade(list);
            setInfo({ skipped: result.skipped, truncated: result.truncated });
        } catch (caught) {
            if (run.current === id) setError(toToolError(caught));
        } finally {
            if (run.current === id) setBusy(false);
        }
    };

    const downloadAll = async () => {
        if (!file || !made) return;
        const entries = await Promise.all(
            made.map(async (item) => ({
                name: item.name,
                data: new Uint8Array(await item.blob.arrayBuffer()),
            })),
        );
        downloadBlob(
            new Blob([makeZip(entries) as Uint8Array<ArrayBuffer>], { type: "application/zip" }),
            zipName(file.name),
        );
    };

    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    if (!file || !bytes)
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

    return (
        <div className="flex flex-col gap-5">
            <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface-2/60 p-3">
                <div className="min-w-0 flex-1 text-sm">
                    <Ltr className="block truncate font-semibold">{file.name}</Ltr>
                    <span className="text-xs text-muted tabular-nums">
                        {formatBytes(file.size, locale)}
                    </span>
                </div>
                <Button onClick={reset} disabled={busy}>
                    {t("another")}
                </Button>
            </div>

            <Checkbox
                label={t("skipSmall")}
                checked={skipSmall}
                onChange={(checked) => {
                    setSkipSmall(checked);
                    setMade(null);
                    setInfo(null);
                }}
            />
            <Button
                variant="primary"
                className="w-fit"
                onClick={() => void extract()}
                disabled={busy}
                data-tool-run=""
            >
                {busy ? UI_STRINGS.working[locale] : t("extract")}
            </Button>
            {busy && progress.total > 0 && <Progress value={progress} locale={locale} />}
            {error && <ErrorMessage error={error} locale={locale} />}

            {made && info && (
                <section className="flex flex-col gap-4" data-tool-result="">
                    <p className="text-sm tabular-nums" role="status">
                        {number.format(made.length)} {t("found")}
                        {info.skipped > 0 && (
                            <>
                                {" · "}
                                {number.format(info.skipped)} {t("skipped")}
                            </>
                        )}
                    </p>
                    {info.truncated && <p className="text-xs text-muted">{t("truncated")}</p>}
                    {made.length === 0 && <p className="text-sm">{t("none")}</p>}
                    {made.length > 0 && (
                        <>
                            <Button
                                variant="primary"
                                className="w-fit"
                                onClick={() => void downloadAll()}
                                data-tool-zip=""
                            >
                                {t("downloadAll")}
                            </Button>
                            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                                {made.map((item) => (
                                    <li
                                        key={item.name}
                                        className="flex flex-col gap-2 rounded-2xl border border-border bg-bg p-3 text-xs"
                                    >
                                        <img
                                            src={item.url}
                                            alt={`${t("alt")} ${item.name}`}
                                            className="h-28 w-full rounded-lg bg-surface-2 object-contain"
                                        />
                                        <Ltr className="block truncate font-semibold">
                                            {item.name}
                                        </Ltr>
                                        <span className="text-muted tabular-nums">
                                            {number.format(item.width)} ×{" "}
                                            {number.format(item.height)} ·{" "}
                                            {formatBytes(item.blob.size, locale)}
                                            {item.pages.length > 0 &&
                                                ` · ${t("onPages")} ${item.pages
                                                    .slice(0, 3)
                                                    .map((page) => number.format(page))
                                                    .join("، ")}`}
                                        </span>
                                        <Button onClick={() => downloadBlob(item.blob, item.name)}>
                                            {t("downloadOne")}
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </section>
            )}
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

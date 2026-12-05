import { useEffect, useId, useRef, useState } from "react";
import { downloadBlob, safeFileName } from "@handyweb/core/files";
import type { ToolError } from "@handyweb/core/runtime";
import { Button, ErrorMessage, FileDrop, Ltr, type ToolUiProps } from "@handyweb/core/ui";
import { strings } from "./i18n";
import { pageToCsv, quoteIdentifier, type ObjectInfo, type Page, type SchemaObject } from "./logic";
import { asToolError, Session } from "./session";

const PAGE_SIZE = 50;

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function Grid({
    page,
    locale,
    label,
}: {
    page: Page;
    locale: ToolUiProps["locale"];
    label: string;
}) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");
    return (
        <div className="max-h-[32rem] overflow-auto rounded-2xl border border-border">
            <table className="w-full text-sm">
                <caption className="sr-only">{label}</caption>
                <thead className="sticky top-0 bg-surface-2 text-xs text-muted">
                    <tr>
                        {page.columns.map((column, index) => (
                            <th
                                key={index}
                                scope="col"
                                className="px-3 py-2 text-start font-semibold"
                            >
                                <Ltr>{column}</Ltr>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {page.rows.map((row, r) => (
                        <tr key={r} className="border-t border-border align-top">
                            {row.map((cell, c) => (
                                <td key={c} className="max-w-80 break-words px-3 py-1.5">
                                    {cell === null ? (
                                        <span className="text-xs italic text-muted">
                                            {t("nullValue")}
                                        </span>
                                    ) : typeof cell === "string" ? (
                                        <span dir="auto">{cell}</span>
                                    ) : (
                                        <span className="text-xs text-muted">
                                            {t("blob")} · {number.format(cell.blob)} {t("bytes")}
                                        </span>
                                    )}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default function SqliteViewer({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");
    const sqlId = useId();
    const objectId = useId();
    const session = useRef<Session | null>(null);

    const [fileName, setFileName] = useState("");
    const [schema, setSchema] = useState<SchemaObject[]>([]);
    const [selected, setSelected] = useState("");
    const [info, setInfo] = useState<ObjectInfo | null>(null);
    const [page, setPage] = useState<Page | null>(null);
    const [pageIndex, setPageIndex] = useState(0);
    const [sql, setSql] = useState("");
    const [result, setResult] = useState<Page | null>(null);
    const [busy, setBusy] = useState<"open" | "query" | null>(null);
    const [error, setError] = useState<ToolError | null>(null);

    const engine = () => (session.current ??= new Session());
    useEffect(() => () => session.current?.close(), []);

    const browsable = schema.filter((item) => item.type === "table" || item.type === "view");
    const others = schema.filter((item) => item.type === "index" || item.type === "trigger");
    const current = schema.find(
        (item) => item.name === selected && item.type !== "index" && item.type !== "trigger",
    );

    const show = async (name: string, index: number) => {
        setError(null);
        try {
            const [described, rows] = await Promise.all([
                engine().call({ type: "describe", name }),
                engine().call({ type: "page", name, offset: index * PAGE_SIZE, size: PAGE_SIZE }),
            ]);
            setInfo(described.info);
            setPage(rows.page);
            setPageIndex(index);
        } catch (failure) {
            setError(asToolError(failure));
        }
    };

    const choose = async (name: string) => {
        setSelected(name);
        setSql(`SELECT * FROM ${quoteIdentifier(name)} LIMIT 100`);
        setResult(null);
        await show(name, 0);
    };

    const openFile = async (file: File) => {
        setBusy("open");
        setError(null);
        setFileName(file.name);
        setSchema([]);
        setInfo(null);
        setPage(null);
        setResult(null);
        setSelected("");
        try {
            const opened = await engine().open(new Uint8Array(await file.arrayBuffer()));
            setSchema(opened.schema);
            const first = opened.schema.find(
                (item) => item.type === "table" || item.type === "view",
            );
            if (first) await choose(first.name);
        } catch (failure) {
            setError(asToolError(failure));
        } finally {
            setBusy(null);
        }
    };

    const run = async () => {
        setBusy("query");
        setError(null);
        try {
            const answer = await engine().call({ type: "query", sql });
            setResult(answer.page);
        } catch (failure) {
            setResult(null);
            setError(asToolError(failure));
        } finally {
            setBusy(null);
        }
    };

    const total = info?.rows ?? null;
    const pages = total === null ? 1 : Math.max(Math.ceil(total / PAGE_SIZE), 1);
    const baseName = safeFileName(fileName.replace(/\.[^.]+$/, ""), "database");

    return (
        <div className="flex flex-col gap-6">
            <FileDrop
                locale={locale}
                accept=".db,.sqlite,.sqlite3,.db3,application/vnd.sqlite3,application/x-sqlite3"
                hint={t("drop")}
                onFile={(file) => void openFile(file)}
            />
            <p className="text-xs text-muted">{t("readOnly")}</p>
            {busy === "open" && <p className="text-sm text-muted">{t("opening")}</p>}
            {error && <ErrorMessage error={error} locale={locale} />}

            {fileName !== "" && schema.length > 0 && (
                <>
                    <p className="text-sm">
                        {t("file")}: <Ltr className="font-mono">{fileName}</Ltr>
                    </p>
                    {browsable.length === 0 ? (
                        <p className="text-sm text-muted">{t("noObjects")}</p>
                    ) : (
                        <div className="flex flex-col gap-1.5 sm:w-96">
                            <label htmlFor={objectId} className="text-xs font-semibold text-muted">
                                {t("object")}
                            </label>
                            <select
                                id={objectId}
                                value={selected}
                                onChange={(event) => void choose(event.target.value)}
                                className={FIELD}
                            >
                                {(["table", "view"] as const).map((type) => {
                                    const items = browsable.filter((item) => item.type === type);
                                    return items.length === 0 ? null : (
                                        <optgroup
                                            key={type}
                                            label={type === "table" ? t("tables") : t("views")}
                                        >
                                            {items.map((item) => (
                                                <option key={item.name} value={item.name}>
                                                    {item.name}
                                                </option>
                                            ))}
                                        </optgroup>
                                    );
                                })}
                            </select>
                        </div>
                    )}

                    {current && info && (
                        <section className="flex flex-col gap-3">
                            <h3 className="text-sm font-semibold">{t("columns")}</h3>
                            <div className="overflow-x-auto rounded-2xl border border-border">
                                <table className="w-full text-sm">
                                    <thead className="bg-surface-2 text-xs text-muted">
                                        <tr>
                                            <th scope="col" className="px-3 py-2 text-start">
                                                {t("columnName")}
                                            </th>
                                            <th scope="col" className="px-3 py-2 text-start">
                                                {t("columnType")}
                                            </th>
                                            <th scope="col" className="px-3 py-2 text-start">
                                                {t("flags")}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {info.columns.map((column) => (
                                            <tr
                                                key={column.name}
                                                className="border-t border-border"
                                            >
                                                <td className="px-3 py-1.5">
                                                    <Ltr className="font-mono">{column.name}</Ltr>
                                                </td>
                                                <td className="px-3 py-1.5">
                                                    <Ltr className="font-mono">
                                                        {column.type || "-"}
                                                    </Ltr>
                                                </td>
                                                <td className="px-3 py-1.5 text-xs text-muted">
                                                    {[
                                                        column.primaryKey ? t("primaryKey") : "",
                                                        column.notNull ? t("notNull") : "",
                                                    ]
                                                        .filter(Boolean)
                                                        .join(", ")}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {current.sql && (
                                <details>
                                    <summary className="cursor-pointer text-sm font-semibold">
                                        {t("schema")}
                                    </summary>
                                    <pre
                                        dir="ltr"
                                        className="mt-2 overflow-x-auto rounded-xl bg-surface-2 p-3 text-xs"
                                    >
                                        {current.sql}
                                    </pre>
                                </details>
                            )}
                        </section>
                    )}

                    {page && current && (
                        <section className="flex flex-col gap-3">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <h3 className="text-sm font-semibold">
                                    {t("rows")}
                                    {total !== null && (
                                        <span className="ms-2 font-normal text-muted">
                                            {number.format(total)} {t("rowsTotal")}
                                        </span>
                                    )}
                                </h3>
                                <Button
                                    onClick={() =>
                                        downloadBlob(
                                            new Blob([`﻿${pageToCsv(page)}`], {
                                                type: "text/csv;charset=utf-8",
                                            }),
                                            `${baseName}-${safeFileName(selected, "table")}-${pageIndex + 1}.csv`,
                                        )
                                    }
                                >
                                    {t("downloadCsv")}
                                </Button>
                            </div>
                            {page.rows.length === 0 ? (
                                <p className="text-sm text-muted">{t("empty")}</p>
                            ) : (
                                <Grid page={page} locale={locale} label={selected} />
                            )}
                            <div className="flex items-center justify-between gap-3">
                                <Button
                                    disabled={pageIndex === 0}
                                    onClick={() => void show(selected, pageIndex - 1)}
                                >
                                    {t("previous")}
                                </Button>
                                <span className="text-sm text-muted">
                                    {t("page")} {number.format(pageIndex + 1)} {t("pageOf")}{" "}
                                    {number.format(pages)}
                                </span>
                                <Button
                                    disabled={!page.truncated}
                                    onClick={() => void show(selected, pageIndex + 1)}
                                >
                                    {t("next")}
                                </Button>
                            </div>
                        </section>
                    )}

                    {others.length > 0 && (
                        <details>
                            <summary className="cursor-pointer text-sm font-semibold">
                                {t("otherObjects")} ({number.format(others.length)})
                            </summary>
                            <ul className="mt-2 flex flex-col gap-2">
                                {others.map((item) => (
                                    <li key={`${item.type}-${item.name}`} className="text-xs">
                                        <Ltr className="font-mono font-semibold">
                                            {item.type} {item.name} ({item.table})
                                        </Ltr>
                                        {item.sql && (
                                            <pre
                                                dir="ltr"
                                                className="mt-1 overflow-x-auto rounded-xl bg-surface-2 p-3"
                                            >
                                                {item.sql}
                                            </pre>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        </details>
                    )}

                    <section className="flex flex-col gap-3">
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor={sqlId} className="text-xs font-semibold text-muted">
                                {t("sql")}
                            </label>
                            <textarea
                                id={sqlId}
                                dir="ltr"
                                rows={4}
                                value={sql}
                                onChange={(event) => setSql(event.target.value)}
                                spellCheck={false}
                                className={`${FIELD} resize-y py-2 font-mono`}
                            />
                            <p className="text-xs text-muted">{t("firstOnly")}</p>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="primary"
                                disabled={busy === "query" || sql.trim() === ""}
                                onClick={() => void run()}
                            >
                                {busy === "query" ? t("running") : t("run")}
                            </Button>
                            {busy === "query" && (
                                <Button onClick={() => session.current?.stop()}>{t("stop")}</Button>
                            )}
                        </div>
                        {result && (
                            <div className="flex flex-col gap-3">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <h3 className="text-sm font-semibold">
                                        {t("result")}
                                        <span className="ms-2 font-normal text-muted">
                                            {number.format(result.rows.length)} {t("resultRows")}
                                        </span>
                                    </h3>
                                    <Button
                                        onClick={() =>
                                            downloadBlob(
                                                new Blob([`﻿${pageToCsv(result)}`], {
                                                    type: "text/csv;charset=utf-8",
                                                }),
                                                `${baseName}-query.csv`,
                                            )
                                        }
                                    >
                                        {t("downloadCsv")}
                                    </Button>
                                </div>
                                {result.truncated && (
                                    <p className="text-xs text-muted">{t("truncated")}</p>
                                )}
                                {result.columns.length > 0 && (
                                    <Grid page={result} locale={locale} label={t("result")} />
                                )}
                            </div>
                        )}
                    </section>
                </>
            )}
        </div>
    );
}

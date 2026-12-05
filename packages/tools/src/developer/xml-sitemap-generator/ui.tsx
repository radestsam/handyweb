import { useId, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import { Button, CopyButton, Pane, UI_STRINGS, type ToolUiProps } from "@handyweb/core/ui";
import { strings, warningLabels } from "./i18n";
import { buildSitemap } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function XmlSitemapGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [urls, setUrls] = useState("");
    const [defaultLastmod, setDefaultLastmod] = useState("");
    const dateId = useId();
    const result = buildSitemap({ urls, defaultLastmod });

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("urls")}
                locale={locale}
                code
                value={urls}
                onChange={(event) => setUrls(event.target.value)}
                placeholder={t("urlsPlaceholder")}
                stats={false}
                className="min-h-52"
                data-tool-input=""
            />
            <div className="flex flex-col gap-1.5 sm:w-96">
                <label htmlFor={dateId} className="text-xs font-semibold text-muted">
                    {t("defaultLastmod")}
                </label>
                <input
                    id={dateId}
                    dir="ltr"
                    value={defaultLastmod}
                    onChange={(event) => setDefaultLastmod(event.target.value)}
                    placeholder="2026-12-01"
                    autoComplete="off"
                    className={FIELD}
                />
            </div>
            {result.warnings.length > 0 && (
                <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                    {result.warnings.map((warning, index) => (
                        <li key={index}>
                            {warning.line > 0 && (
                                <>
                                    {t("line")} {warning.line}:{" "}
                                </>
                            )}
                            {warningLabels[warning.code][locale]}
                        </li>
                    ))}
                </ul>
            )}
            <Pane
                label={`${t("output")} (${result.entries.length} ${t("count")})`}
                locale={locale}
                code
                value={result.xml}
                readOnly
                placeholder={t("empty")}
                className="min-h-64"
                actions={<CopyButton text={result.xml} locale={locale} compact />}
                data-tool-output=""
            />
            <div className="flex justify-end">
                <Button
                    variant="primary"
                    disabled={result.xml === ""}
                    onClick={() =>
                        downloadBlob(
                            new Blob([result.xml], { type: "application/xml;charset=utf-8" }),
                            "sitemap.xml",
                        )
                    }
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

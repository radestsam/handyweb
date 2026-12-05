import { useMemo, useState } from "react";
import { CopyButton, Ltr, Pane, type ToolUiProps } from "@handyweb/core/ui";
import { strings, warningLabels } from "./i18n";
import { analyze, toReport, type Card } from "./logic";

function Preview({
    heading,
    card,
    locale,
    large,
}: {
    heading: string;
    card: Card;
    locale: ToolUiProps["locale"];
    large: boolean;
}) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    return (
        <section
            aria-label={heading}
            className="flex min-w-0 flex-col gap-2 rounded-2xl border border-border bg-surface p-3"
        >
            <h3 className="text-xs font-semibold text-muted">{heading}</h3>
            <div
                className={`flex ${large ? "flex-col" : "flex-row"} overflow-hidden rounded-xl border border-border`}
            >
                <div
                    className={`flex items-center justify-center bg-surface-2 p-2 text-center text-xs text-muted ${
                        large ? "aspect-[1.91/1] w-full" : "size-24 shrink-0"
                    }`}
                >
                    {card.image === "" ? (
                        t("noImage")
                    ) : (
                        <span className="min-w-0">
                            {t("imageNotLoaded")} <Ltr className="break-all">{card.image}</Ltr>
                        </span>
                    )}
                </div>
                <div className="flex min-w-0 flex-col gap-0.5 p-3">
                    {card.host && (
                        <p className="text-xs uppercase text-muted">
                            <Ltr>{card.host}</Ltr>
                        </p>
                    )}
                    <p dir="auto" className="break-words text-sm font-semibold">
                        {card.title || t("noTitle")}
                    </p>
                    {card.description && (
                        <p dir="auto" className="line-clamp-3 break-words text-xs text-muted">
                            {card.description}
                        </p>
                    )}
                </div>
            </div>
        </section>
    );
}

export default function OgPreviewGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [html, setHtml] = useState("");
    const analysis = useMemo(() => analyze(html), [html]);
    const ready = html.trim() !== "";
    const report = ready ? toReport(analysis) : "";

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("input")}
                locale={locale}
                code
                value={html}
                onChange={(event) => setHtml(event.target.value)}
                placeholder={t("inputPlaceholder")}
                className="min-h-48"
                data-tool-input=""
            />
            {ready && (
                <>
                    <div className="grid gap-3 md:grid-cols-2">
                        <Preview
                            heading={t("openCard")}
                            card={analysis.open}
                            locale={locale}
                            large
                        />
                        <Preview
                            heading={t("twitterCard")}
                            card={analysis.twitter}
                            locale={locale}
                            large={analysis.twitter.card !== "summary"}
                        />
                    </div>
                    <section className="flex flex-col gap-2">
                        <h3 className="text-sm font-semibold">{t("warnings")}</h3>
                        {analysis.warnings.length === 0 ? (
                            <p className="text-sm text-muted">{t("noWarnings")}</p>
                        ) : (
                            <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                                {analysis.warnings.map((warning) => (
                                    <li key={warning}>{warningLabels[warning][locale]}</li>
                                ))}
                            </ul>
                        )}
                    </section>
                </>
            )}
            <Pane
                label={t("report")}
                locale={locale}
                code
                value={report}
                readOnly
                stats={false}
                className="min-h-32"
                actions={<CopyButton text={report} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

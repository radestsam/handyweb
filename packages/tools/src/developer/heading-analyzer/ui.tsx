import { useMemo, useState } from "react";
import { CopyButton, Pane, type ToolUiProps } from "@handyweb/core/ui";
import { issueLabels, strings } from "./i18n";
import { analyze } from "./logic";

export default function HeadingAnalyzer({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [html, setHtml] = useState("");
    const result = useMemo(() => analyze(html), [html]);
    const ready = html.trim() !== "";

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("input")}
                locale={locale}
                code
                value={html}
                onChange={(event) => setHtml(event.target.value)}
                placeholder={t("inputPlaceholder")}
                className="min-h-56"
                data-tool-input=""
            />
            {ready && (
                <>
                    <p className="text-sm text-muted">
                        {t("counts")}:{" "}
                        <span dir="ltr" className="ltr-isolate font-mono">
                            {result.counts
                                .map((count, index) => `H${index + 1}: ${count}`)
                                .join("  ")}
                        </span>
                    </p>
                    <section className="flex flex-col gap-2">
                        <h3 className="text-sm font-semibold">{t("issues")}</h3>
                        {result.issues.length === 0 ? (
                            <p className="text-sm text-muted">{t("noIssues")}</p>
                        ) : (
                            <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                                {result.issues.map((issue, index) => (
                                    <li key={index}>
                                        {issue.position > 0 && (
                                            <>
                                                {t("heading")} {issue.position}:{" "}
                                            </>
                                        )}
                                        {issueLabels[issue.code][locale]}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                </>
            )}
            <Pane
                label={t("outline")}
                locale={locale}
                code
                value={result.outline}
                readOnly
                stats={false}
                className="min-h-40"
                actions={<CopyButton text={result.outline} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

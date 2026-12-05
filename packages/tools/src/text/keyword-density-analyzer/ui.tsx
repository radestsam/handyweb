import { useMemo, useState } from "react";
import { Checkbox, CopyButton, Ltr, Pane, Segmented, type ToolUiProps } from "@handyweb/core/ui";
import { strings } from "./i18n";
import { analyzeKeywords, toTsv, type KeywordOptions } from "./logic";

export default function KeywordDensityAnalyzer({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [text, setText] = useState("");
    const [options, setOptions] = useState<KeywordOptions>({
        size: 1,
        skipStopWords: true,
        limit: 20,
    });
    const result = useMemo(() => analyzeKeywords(text, options), [text, options]);
    const tsv = toTsv(result.keywords);
    const digits = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", {
        maximumFractionDigits: 2,
    });

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("input")}
                locale={locale}
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={t("inputPlaceholder")}
                className="min-h-48"
                dir="auto"
                data-tool-input=""
            />
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<string>
                    legend={t("size")}
                    value={String(options.size)}
                    onChange={(value) =>
                        setOptions({ ...options, size: Number(value) as 1 | 2 | 3 })
                    }
                    options={["1", "2", "3"].map((value) => ({ value, label: value }))}
                />
                <Segmented<string>
                    legend={t("limit")}
                    value={String(options.limit)}
                    onChange={(value) => setOptions({ ...options, limit: Number(value) })}
                    options={["10", "20", "50"].map((value) => ({ value, label: value }))}
                />
                <Checkbox
                    label={t("skipStopWords")}
                    checked={options.skipStopWords}
                    onChange={(skipStopWords) => setOptions({ ...options, skipStopWords })}
                />
            </div>
            {text.trim() !== "" && (
                <section className="flex flex-col gap-2">
                    <p className="text-sm text-muted">
                        {digits.format(result.words)} {t("words")}, {digits.format(result.unique)}{" "}
                        {t("unique")}
                    </p>
                    {result.keywords.length === 0 ? (
                        <p className="text-sm text-muted">{t("none")}</p>
                    ) : (
                        <div className="overflow-x-auto rounded-2xl border border-border">
                            <table className="w-full text-sm">
                                <caption className="sr-only">{t("results")}</caption>
                                <thead className="bg-surface-2/60 text-xs text-muted">
                                    <tr>
                                        <th scope="col" className="px-3 py-2 text-start">
                                            {t("term")}
                                        </th>
                                        <th scope="col" className="px-3 py-2 text-start">
                                            {t("count")}
                                        </th>
                                        <th scope="col" className="px-3 py-2 text-start">
                                            {t("density")}
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {result.keywords.map((item) => (
                                        <tr key={item.term} className="border-t border-border">
                                            <td className="px-3 py-2">
                                                <bdi>{item.term}</bdi>
                                            </td>
                                            <td className="px-3 py-2 tabular-nums">
                                                {digits.format(item.count)}
                                            </td>
                                            <td className="px-3 py-2 tabular-nums">
                                                <Ltr>{item.density}%</Ltr>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}
            <Pane
                label={t("report")}
                locale={locale}
                code
                value={tsv}
                readOnly
                stats={false}
                className="min-h-32"
                actions={<CopyButton text={tsv} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

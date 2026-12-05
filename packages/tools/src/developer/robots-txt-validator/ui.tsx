import { useId, useMemo, useState } from "react";
import { CopyButton, Ltr, Pane, type ToolUiProps } from "@handyweb/core/ui";
import { issueLabels, strings } from "./i18n";
import { parseRobots, testPath } from "./logic";

const FIELD =
    "w-full rounded-xl border border-border bg-surface-2/60 px-3 py-2 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function RobotsTxtValidator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [text, setText] = useState("");
    const [agent, setAgent] = useState("Googlebot");
    const [paths, setPaths] = useState("/");
    const agentId = useId();
    const pathsId = useId();
    const parsed = useMemo(() => parseRobots(text), [text]);
    const list = paths
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line !== "");
    const results = text.trim() === "" ? [] : list.map((path) => testPath(parsed, agent, path));
    const issues = text.trim() === "" ? [] : parsed.issues;

    const report =
        text.trim() === ""
            ? ""
            : [
                  `${parsed.groups.length} ${t("summary")}, ${parsed.sitemaps.length} ${t("sitemaps")}`,
                  ...issues.map(
                      (issue) =>
                          `${issue.line > 0 ? `${t("line")} ${issue.line}: ` : ""}${issueLabels[issue.code][locale]}`,
                  ),
                  ...results.map(
                      (result) =>
                          `${result.path}  ${result.allowed ? t("allowed") : t("blocked")}${
                              result.rule
                                  ? `  ${result.rule.kind === "allow" ? "Allow" : "Disallow"}: ${result.rule.pattern}`
                                  : ""
                          }`,
                  ),
              ].join("\n");

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("input")}
                locale={locale}
                code
                value={text}
                onChange={(event) => setText(event.target.value)}
                placeholder={t("inputPlaceholder")}
                className="min-h-64"
                data-tool-input=""
            />
            <div className="grid gap-3 sm:grid-cols-[1fr_2fr]">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={agentId} className="text-xs font-semibold text-muted">
                        {t("agent")}
                    </label>
                    <input
                        id={agentId}
                        dir="ltr"
                        value={agent}
                        onChange={(event) => setAgent(event.target.value)}
                        autoComplete="off"
                        className={`${FIELD} min-h-11 py-0`}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={pathsId} className="text-xs font-semibold text-muted">
                        {t("paths")}
                    </label>
                    <textarea
                        id={pathsId}
                        dir="ltr"
                        rows={3}
                        value={paths}
                        onChange={(event) => setPaths(event.target.value)}
                        spellCheck={false}
                        className={`${FIELD} resize-y`}
                    />
                </div>
            </div>
            {text.trim() !== "" && (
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
            )}
            {text.trim() !== "" && (
                <section aria-labelledby={`${pathsId}-issues`} className="flex flex-col gap-2">
                    <h3 id={`${pathsId}-issues`} className="text-sm font-semibold">
                        {t("issues")}
                    </h3>
                    {issues.length === 0 ? (
                        <p className="text-sm text-muted">{t("noIssues")}</p>
                    ) : (
                        <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                            {issues.map((issue, index) => (
                                <li key={index}>
                                    {issue.line > 0 && (
                                        <>
                                            {t("line")} {issue.line}:{" "}
                                        </>
                                    )}
                                    {issueLabels[issue.code][locale]}
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}
            {results.length > 0 && (
                <section className="flex flex-col gap-2">
                    <h3 className="text-sm font-semibold">{t("results")}</h3>
                    <div className="overflow-x-auto rounded-2xl border border-border">
                        <table className="w-full text-sm">
                            <thead className="bg-surface-2/60 text-start text-xs text-muted">
                                <tr>
                                    <th scope="col" className="px-3 py-2 text-start">
                                        {t("path")}
                                    </th>
                                    <th scope="col" className="px-3 py-2 text-start">
                                        {t("result")}
                                    </th>
                                    <th scope="col" className="px-3 py-2 text-start">
                                        {t("rule")}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {results.map((result, index) => (
                                    <tr key={index} className="border-t border-border align-top">
                                        <td className="px-3 py-2">
                                            <Ltr>{result.path}</Ltr>
                                        </td>
                                        <td className="px-3 py-2 font-semibold">
                                            {result.allowed ? t("allowed") : t("blocked")}
                                        </td>
                                        <td className="px-3 py-2">
                                            {result.rule ? (
                                                <>
                                                    <Ltr>
                                                        {result.rule.kind === "allow"
                                                            ? "Allow"
                                                            : "Disallow"}
                                                        : {result.rule.pattern}
                                                    </Ltr>{" "}
                                                    <span className="text-muted">
                                                        ({t("line")} {result.rule.line})
                                                    </span>
                                                </>
                                            ) : (
                                                <span className="text-muted">
                                                    {result.group === null
                                                        ? t("noGroup")
                                                        : t("noRule")}
                                                </span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            )}
        </div>
    );
}

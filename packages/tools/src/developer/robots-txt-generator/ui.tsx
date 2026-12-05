import { useId, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import { Button, CopyButton, Pane, UI_STRINGS, type ToolUiProps } from "@handyweb/core/ui";
import { presetLabels, strings, warningLabels } from "./i18n";
import {
    buildRobots,
    checkRobots,
    emptyGroup,
    preset,
    type PresetId,
    type RobotsGroup,
    type RobotsSpec,
} from "./logic";

const FIELD =
    "w-full rounded-xl border border-border bg-surface-2/60 px-3 py-2 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function Area({
    label,
    value,
    rows,
    onChange,
    ...rest
}: {
    label: string;
    value: string;
    rows: number;
    onChange: (value: string) => void;
    "data-tool-input"?: string | undefined;
}) {
    const id = useId();
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-xs font-semibold text-muted">
                {label}
            </label>
            <textarea
                id={id}
                dir="ltr"
                rows={rows}
                value={value}
                onChange={(event) => onChange(event.target.value)}
                spellCheck={false}
                className={`${FIELD} resize-y`}
                {...rest}
            />
        </div>
    );
}

const PRESETS: readonly PresetId[] = ["allow-all", "block-all", "block-ai"];

export default function RobotsTxtGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [spec, setSpec] = useState<RobotsSpec>(preset("allow-all"));
    const text = buildRobots(spec);
    const warnings = checkRobots(spec);
    const setGroup = (index: number, change: Partial<RobotsGroup>) =>
        setSpec({
            ...spec,
            groups: spec.groups.map((group, i) => (i === index ? { ...group, ...change } : group)),
        });

    return (
        <div className="flex flex-col gap-6">
            <div
                className="flex flex-wrap items-center gap-2"
                role="group"
                aria-label={t("presets")}
            >
                <span className="text-xs font-semibold text-muted">{t("presets")}</span>
                {PRESETS.map((id) => (
                    <Button key={id} onClick={() => setSpec(preset(id))}>
                        {presetLabels[id][locale]}
                    </Button>
                ))}
            </div>
            <div className="flex flex-col gap-4">
                {spec.groups.map((group, index) => (
                    <fieldset
                        key={index}
                        className="flex flex-col gap-3 rounded-2xl border border-border p-4"
                    >
                        <legend className="px-2 text-sm font-semibold">
                            {t("group")} {index + 1}
                        </legend>
                        <div className="grid gap-3 sm:grid-cols-3">
                            <Area
                                label={t("agents")}
                                rows={3}
                                value={group.agents}
                                onChange={(agents) => setGroup(index, { agents })}
                                data-tool-input={index === 0 ? "" : undefined}
                            />
                            <Area
                                label={t("allow")}
                                rows={3}
                                value={group.allow}
                                onChange={(allow) => setGroup(index, { allow })}
                            />
                            <Area
                                label={t("disallow")}
                                rows={3}
                                value={group.disallow}
                                onChange={(disallow) => setGroup(index, { disallow })}
                            />
                        </div>
                        <div className="flex flex-wrap items-end justify-between gap-3">
                            <label className="flex flex-col gap-1.5 text-xs font-semibold text-muted">
                                {t("crawlDelay")}
                                <input
                                    dir="ltr"
                                    inputMode="decimal"
                                    value={group.crawlDelay}
                                    onChange={(event) =>
                                        setGroup(index, { crawlDelay: event.target.value })
                                    }
                                    className={`${FIELD} min-h-11 w-32 py-0`}
                                />
                            </label>
                            {spec.groups.length > 1 && (
                                <Button
                                    variant="ghost"
                                    onClick={() =>
                                        setSpec({
                                            ...spec,
                                            groups: spec.groups.filter((_, i) => i !== index),
                                        })
                                    }
                                >
                                    {t("removeGroup")}
                                </Button>
                            )}
                        </div>
                    </fieldset>
                ))}
                <div>
                    <Button
                        onClick={() => setSpec({ ...spec, groups: [...spec.groups, emptyGroup()] })}
                    >
                        {t("addGroup")}
                    </Button>
                </div>
            </div>
            <Area
                label={t("sitemaps")}
                rows={2}
                value={spec.sitemaps}
                onChange={(sitemaps) => setSpec({ ...spec, sitemaps })}
            />
            {warnings.length > 0 && (
                <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                    {warnings.map((warning) => (
                        <li key={warning}>{warningLabels[warning][locale]}</li>
                    ))}
                </ul>
            )}
            <Pane
                label={t("output")}
                locale={locale}
                code
                value={text}
                readOnly
                stats={false}
                placeholder={t("empty")}
                className="min-h-48"
                actions={<CopyButton text={text} locale={locale} compact />}
                data-tool-output=""
            />
            <div className="flex justify-end">
                <Button
                    variant="primary"
                    disabled={text === ""}
                    onClick={() =>
                        downloadBlob(
                            new Blob([text], { type: "text/plain;charset=utf-8" }),
                            "robots.txt",
                        )
                    }
                >
                    {UI_STRINGS.download[locale]}
                </Button>
            </div>
        </div>
    );
}

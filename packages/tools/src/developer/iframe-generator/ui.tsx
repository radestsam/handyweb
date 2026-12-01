import { useId, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import { Checkbox, CopyButton, ErrorMessage, Pane, type ToolUiProps } from "@handyweb/core/ui";
import { strings } from "./i18n";
import {
    buildIframe,
    PERMISSIONS,
    SANDBOX_FLAGS,
    type IframeSpec,
    type Permission,
    type SandboxFlag,
} from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function IframeGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [spec, setSpec] = useState<IframeSpec>({
        url: "",
        title: "",
        responsive: true,
        width: "560",
        height: "315",
        ratio: "16 / 9",
        lazy: true,
        sandbox: false,
        flags: ["allow-scripts", "allow-same-origin"],
        permissions: ["fullscreen"],
    });
    const urlId = useId();
    const titleId = useId();
    const widthId = useId();
    const heightId = useId();
    const ratioId = useId();
    const set = (change: Partial<IframeSpec>) => setSpec({ ...spec, ...change });
    const toggle = <T,>(list: T[], item: T, on: boolean) =>
        on ? [...list, item] : list.filter((x) => x !== item);

    const result = useMemo((): ToolResult<string> | null => {
        if (spec.url.trim() === "") return null;
        try {
            return { ok: true, value: buildIframe(spec) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [spec]);
    const output = result?.ok ? result.value : "";

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={urlId} className="text-xs font-semibold text-muted">
                        {t("url")}
                    </label>
                    <input
                        id={urlId}
                        type="url"
                        dir="ltr"
                        value={spec.url}
                        onChange={(event) => set({ url: event.target.value })}
                        placeholder="https://www.youtube.com/watch?v=…"
                        autoComplete="off"
                        className={`${FIELD} font-mono`}
                        data-tool-input=""
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={titleId} className="text-xs font-semibold text-muted">
                        {t("title")}
                    </label>
                    <input
                        id={titleId}
                        dir="auto"
                        value={spec.title}
                        onChange={(event) => set({ title: event.target.value })}
                        className={FIELD}
                    />
                </div>
            </div>
            <Checkbox
                label={t("responsive")}
                checked={spec.responsive}
                onChange={(responsive) => set({ responsive })}
            />
            <div className="grid gap-3 sm:grid-cols-3">
                {spec.responsive ? (
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={ratioId} className="text-xs font-semibold text-muted">
                            {t("ratio")}
                        </label>
                        <input
                            id={ratioId}
                            dir="ltr"
                            value={spec.ratio}
                            onChange={(e) => set({ ratio: e.target.value })}
                            className={`${FIELD} font-mono`}
                        />
                    </div>
                ) : (
                    <>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor={widthId} className="text-xs font-semibold text-muted">
                                {t("width")}
                            </label>
                            <input
                                id={widthId}
                                type="number"
                                dir="ltr"
                                value={spec.width}
                                onChange={(e) => set({ width: e.target.value })}
                                className={FIELD}
                            />
                        </div>
                        <div className="flex flex-col gap-1.5">
                            <label htmlFor={heightId} className="text-xs font-semibold text-muted">
                                {t("height")}
                            </label>
                            <input
                                id={heightId}
                                type="number"
                                dir="ltr"
                                value={spec.height}
                                onChange={(e) => set({ height: e.target.value })}
                                className={FIELD}
                            />
                        </div>
                    </>
                )}
            </div>
            <div className="flex flex-wrap gap-x-6">
                <Checkbox
                    label={t("lazy")}
                    checked={spec.lazy}
                    onChange={(lazy) => set({ lazy })}
                />
                <Checkbox
                    label={t("sandbox")}
                    checked={spec.sandbox}
                    onChange={(sandbox) => set({ sandbox })}
                />
            </div>
            {spec.sandbox && (
                <fieldset>
                    <legend className="mb-1 text-xs font-semibold text-muted">{t("flags")}</legend>
                    <div className="grid gap-x-6 sm:grid-cols-3">
                        {SANDBOX_FLAGS.map((flag) => (
                            <Checkbox
                                key={flag}
                                label={flag}
                                checked={spec.flags.includes(flag)}
                                onChange={(on) =>
                                    set({ flags: toggle<SandboxFlag>(spec.flags, flag, on) })
                                }
                            />
                        ))}
                    </div>
                    {spec.flags.includes("allow-scripts") &&
                        spec.flags.includes("allow-same-origin") && (
                            <p className="mt-1 text-xs text-muted">{t("flagsNote")}</p>
                        )}
                </fieldset>
            )}
            <fieldset>
                <legend className="mb-1 text-xs font-semibold text-muted">
                    {t("permissions")}
                </legend>
                <div className="grid gap-x-6 sm:grid-cols-3">
                    {PERMISSIONS.map((permission) => (
                        <Checkbox
                            key={permission}
                            label={permission}
                            checked={spec.permissions.includes(permission)}
                            onChange={(on) =>
                                set({
                                    permissions: toggle<Permission>(
                                        spec.permissions,
                                        permission,
                                        on,
                                    ),
                                })
                            }
                        />
                    ))}
                </div>
            </fieldset>
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            <Pane
                label="HTML"
                locale={locale}
                code
                value={output}
                readOnly
                stats={false}
                placeholder={t("needUrl")}
                className="min-h-32"
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

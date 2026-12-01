import { useId, useState, type ReactNode } from "react";
import {
    Checkbox,
    CopyButton,
    Ltr,
    Pane,
    PaneAction,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { checkInfo, issueMessages, strings } from "./i18n";
import {
    buildCommand,
    CHECK_FIELDS,
    DEFAULT_OPTIONS,
    GO_INSTALL,
    NW_CHECKS,
    type HttpMethod,
    type NwCheck,
    type NwOptions,
    type Profile,
    type ReachPreset,
    type Region,
    type TraceMethod,
} from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-base text-text outline-none focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";
const CODE_FIELD = `${FIELD} font-mono`;

const REGIONS: readonly Region[] = ["", "ir", "global", "ru", "tr", "cn"];

function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
    const id = useId();
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={id} className="text-xs font-semibold text-muted">
                {label}
            </label>
            {children(id)}
        </div>
    );
}

const asCheck = (value: unknown): NwCheck | undefined => NW_CHECKS.find((check) => check === value);
const asRegion = (value: unknown): Region | undefined => REGIONS.find((item) => item === value);

/**
 * The form, the command, and the guide text. `lockedCheck` fixes the check and
 * hides the choice; the guide pages for one check use it.
 */
export function NwBuilder({
    locale,
    presetOptions,
    lockedCheck,
}: ToolUiProps & { lockedCheck?: NwCheck }) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [options, setOptions] = useState<NwOptions>(() => ({
        ...DEFAULT_OPTIONS,
        check: lockedCheck ?? asCheck(presetOptions?.["check"]) ?? DEFAULT_OPTIONS.check,
        region: asRegion(presetOptions?.["region"]) ?? DEFAULT_OPTIONS.region,
    }));
    const set = (patch: Partial<NwOptions>) => setOptions((old) => ({ ...old, ...patch }));
    const fields = CHECK_FIELDS[options.check];
    const built = buildCommand(options);
    const info = checkInfo[options.check];
    const visibleIssues = built.issues.filter(
        (issue) => !(issue.code === "target-missing" && options.target.trim() === ""),
    );

    const targetLabel = {
        none: "",
        host: t("targetHost"),
        any: t("targetAny"),
        hostport: t("targetHostPort"),
        tlstarget: t("targetTls"),
        url: t("targetUrl"),
        list: t("targetList"),
    }[fields.target];

    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-3 sm:grid-cols-2">
                {!lockedCheck && (
                    <Field label={t("check")}>
                        {(id) => (
                            <select
                                id={id}
                                value={options.check}
                                onChange={(event) =>
                                    set({ check: asCheck(event.target.value) ?? "diagnose" })
                                }
                                className={FIELD}
                            >
                                {NW_CHECKS.map((check) => (
                                    <option key={check} value={check}>
                                        {checkInfo[check].name[locale]}
                                    </option>
                                ))}
                            </select>
                        )}
                    </Field>
                )}
                {fields.target === "list" ? (
                    <div className="sm:col-span-2">
                        <Field label={targetLabel}>
                            {(id) => (
                                <textarea
                                    id={id}
                                    dir="ltr"
                                    rows={3}
                                    autoComplete="off"
                                    spellCheck={false}
                                    value={options.target}
                                    onChange={(event) => set({ target: event.target.value })}
                                    placeholder={"github.com\nproxy.golang.org"}
                                    className={`${CODE_FIELD} py-2`}
                                    data-tool-input=""
                                />
                            )}
                        </Field>
                    </div>
                ) : fields.target !== "none" ? (
                    <Field label={targetLabel}>
                        {(id) => (
                            <input
                                id={id}
                                dir="ltr"
                                autoComplete="off"
                                spellCheck={false}
                                value={options.target}
                                onChange={(event) => set({ target: event.target.value })}
                                placeholder={
                                    fields.target === "url" ? "https://example.com" : "example.com"
                                }
                                className={CODE_FIELD}
                                data-tool-input=""
                            />
                        )}
                    </Field>
                ) : null}
            </div>

            {fields.resolver && (
                <Field label={t("resolvers")}>
                    {(id) => (
                        <>
                            <textarea
                                id={id}
                                dir="ltr"
                                rows={2}
                                autoComplete="off"
                                spellCheck={false}
                                value={options.resolvers}
                                onChange={(event) => set({ resolvers: event.target.value })}
                                placeholder={"1.1.1.1\ntls://9.9.9.9"}
                                className={`${CODE_FIELD} py-2`}
                                {...(fields.target === "none" ? { "data-tool-input": "" } : {})}
                            />
                            <span className="text-xs text-muted">{t("resolverHint")}</span>
                        </>
                    )}
                </Field>
            )}

            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                {fields.profile && (
                    <Segmented<Profile>
                        legend={t("profile")}
                        value={options.profile}
                        onChange={(profile) => set({ profile })}
                        options={[
                            { value: "quick", label: t("quick") },
                            { value: "standard", label: t("standard") },
                            { value: "deep", label: t("deep") },
                        ]}
                    />
                )}
                {fields.region && (
                    <Field label={t("region")}>
                        {(id) => (
                            <select
                                id={id}
                                value={options.region}
                                onChange={(event) =>
                                    set({ region: asRegion(event.target.value) ?? "" })
                                }
                                className={FIELD}
                            >
                                {REGIONS.map((region) => (
                                    <option key={region} value={region}>
                                        {region === "" ? t("regionDefault") : region}
                                    </option>
                                ))}
                            </select>
                        )}
                    </Field>
                )}
                {fields.control && (
                    <Field label={t("control")}>
                        {(id) => (
                            <input
                                id={id}
                                dir="ltr"
                                autoComplete="off"
                                spellCheck={false}
                                value={options.control}
                                onChange={(event) => set({ control: event.target.value })}
                                placeholder="www.example.net"
                                className={CODE_FIELD}
                            />
                        )}
                    </Field>
                )}
                {fields.traceOptions && (
                    <>
                        <Segmented<TraceMethod>
                            legend={t("traceMethod")}
                            value={options.traceMethod}
                            onChange={(traceMethod) => set({ traceMethod })}
                            options={[
                                { value: "auto", label: t("auto") },
                                { value: "icmp", label: "ICMP" },
                                { value: "tcp", label: "TCP" },
                            ]}
                        />
                        <Field label={t("port")}>
                            {(id) => (
                                <input
                                    id={id}
                                    dir="ltr"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    value={options.port}
                                    onChange={(event) => set({ port: event.target.value })}
                                    placeholder="443"
                                    className={CODE_FIELD}
                                />
                            )}
                        </Field>
                    </>
                )}
                {fields.httpOptions && (
                    <>
                        <Segmented<HttpMethod>
                            legend={t("httpMethod")}
                            value={options.httpMethod}
                            onChange={(httpMethod) => set({ httpMethod })}
                            options={[
                                { value: "GET", label: "GET" },
                                { value: "HEAD", label: "HEAD" },
                            ]}
                        />
                        <Field label={t("maxRedirects")}>
                            {(id) => (
                                <input
                                    id={id}
                                    dir="ltr"
                                    inputMode="numeric"
                                    autoComplete="off"
                                    value={options.maxRedirects}
                                    onChange={(event) => set({ maxRedirects: event.target.value })}
                                    placeholder="10"
                                    className={CODE_FIELD}
                                />
                            )}
                        </Field>
                    </>
                )}
                {fields.reachPreset && (
                    <Segmented<ReachPreset>
                        legend={t("reachPreset")}
                        value={options.reachPreset}
                        onChange={(reachPreset) => set({ reachPreset })}
                        options={[
                            { value: "", label: t("presetNone") },
                            { value: "dev", label: t("presetDev") },
                            { value: "work", label: t("presetWork") },
                        ]}
                    />
                )}
                <Checkbox
                    label={t("json")}
                    checked={options.json}
                    onChange={(json) => set({ json })}
                />
                <Checkbox
                    label={t("quiet")}
                    checked={options.quiet}
                    onChange={(quiet) => set({ quiet })}
                />
            </div>

            {visibleIssues.length > 0 && (
                <div
                    role="alert"
                    className="rounded-xl border border-border bg-surface-2/60 p-3 text-sm"
                >
                    <p className="mb-1 font-semibold">{t("issues")}</p>
                    <ul className="list-disc ps-5">
                        {visibleIssues.map((issue, index) => (
                            <li key={index}>
                                {issueMessages[issue.code][locale]}
                                {issue.value ? (
                                    <>
                                        {" "}
                                        <Ltr>{issue.value}</Ltr>
                                    </>
                                ) : null}
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            <Pane
                label={t("command")}
                locale={locale}
                code
                readOnly
                value={built.command}
                placeholder={t("commandHere")}
                className="min-h-24"
                stats={false}
                actions={
                    <>
                        <CopyButton text={built.command} locale={locale} compact />
                        <PaneAction
                            icon="clear"
                            label={UI_STRINGS.clear[locale]}
                            onClick={() => setOptions(DEFAULT_OPTIONS)}
                        />
                    </>
                }
                data-tool-output=""
            />
            {built.command !== "" && built.needsRoot && <p className="text-sm">{t("needsRoot")}</p>}

            <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                <h2 className="border-b border-border/70 px-4 py-2.5 text-sm font-semibold">
                    {info.name[locale]}
                </h2>
                <div className="flex flex-col gap-3 px-4 py-3 text-sm">
                    <p>{info.what[locale]}</p>
                    <h3 className="text-xs font-semibold text-muted">{t("howToRead")}</h3>
                    <ul className="list-disc ps-5">
                        {info.read.map((line, index) => (
                            <li key={index}>{line[locale]}</li>
                        ))}
                    </ul>
                    <h3 className="text-xs font-semibold text-muted">{t("exitCodes")}</h3>
                    <p>{info.exit[locale]}</p>
                </div>
            </section>

            <section className="overflow-hidden rounded-2xl border border-border bg-bg">
                <h2 className="border-b border-border/70 px-4 py-2.5 text-sm font-semibold">
                    {t("installTitle")}
                </h2>
                <div className="flex flex-col gap-3 px-4 py-3 text-sm">
                    <p>{t("installGo")}</p>
                    <Ltr
                        as="div"
                        className="rounded-xl bg-surface-2 px-3 py-2 font-mono text-sm break-all"
                    >
                        {GO_INSTALL}
                    </Ltr>
                    <p>{t("installOther")}</p>
                    <p>{t("installWarning")}</p>
                    <a
                        href="https://nwrk.ir/docs/install/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="underline"
                    >
                        {t("installLink")}
                        <span className="sr-only"> {t("newTab")}</span>
                    </a>
                </div>
            </section>

            <p className="text-xs text-muted">{t("note")}</p>
        </div>
    );
}

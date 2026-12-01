import { useId, useState } from "react";
import type { Locale } from "@handyweb/core";
import { Button, Checkbox, CopyButton, Pane, Segmented, type ToolUiProps } from "@handyweb/core/ui";
import { strings } from "./i18n";
import { buildCurl, type AuthKind, type BodyKind, type CurlSpec, type Pair } from "./logic";

const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"] as const;

const FIELD =
    "min-h-11 w-full min-w-0 rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:font-sans placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function PairsEditor({
    legend,
    pairs,
    onChange,
    locale,
    namePlaceholder,
}: {
    legend: string;
    pairs: Pair[];
    onChange: (pairs: Pair[]) => void;
    locale: Locale;
    namePlaceholder: string;
}) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const update = (index: number, change: Partial<Pair>) =>
        onChange(pairs.map((pair, i) => (i === index ? { ...pair, ...change } : pair)));
    return (
        <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-xs font-semibold text-muted">{legend}</legend>
            {pairs.map((pair, index) => (
                <div key={index} className="flex items-center gap-2">
                    <input
                        dir="ltr"
                        value={pair.name}
                        onChange={(event) => update(index, { name: event.target.value })}
                        placeholder={namePlaceholder}
                        aria-label={`${legend} ${index + 1}: ${t("name")}`}
                        autoComplete="off"
                        spellCheck={false}
                        className={`${FIELD} sm:max-w-56`}
                    />
                    <input
                        dir="auto"
                        value={pair.value}
                        onChange={(event) => update(index, { value: event.target.value })}
                        placeholder={t("value")}
                        aria-label={`${legend} ${index + 1}: ${t("value")}`}
                        autoComplete="off"
                        spellCheck={false}
                        className={FIELD}
                    />
                    <button
                        type="button"
                        onClick={() => onChange(pairs.filter((_, i) => i !== index))}
                        aria-label={`${t("remove")}: ${legend} ${index + 1}`}
                        className="grid size-10 shrink-0 place-items-center rounded-lg text-muted hover:bg-surface-2 hover:text-text"
                    >
                        ×
                    </button>
                </div>
            ))}
            <div>
                <Button
                    variant="ghost"
                    className="min-h-9 px-3"
                    onClick={() => onChange([...pairs, { name: "", value: "" }])}
                >
                    + {t("add")}
                </Button>
            </div>
        </fieldset>
    );
}

export default function CurlBuilder({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const methodId = useId();
    const urlId = useId();
    const bodyId = useId();
    const [spec, setSpec] = useState<CurlSpec>({
        method: "GET",
        url: "",
        query: [],
        headers: [],
        bodyKind: "none",
        body: "",
        fields: [],
        auth: "none",
        user: "",
        password: "",
        token: "",
        follow: false,
        insecure: false,
        silent: false,
        include: false,
        compressed: false,
        multiline: true,
    });
    const set = (change: Partial<CurlSpec>) => setSpec({ ...spec, ...change });
    const output = spec.url.trim() === "" ? "" : buildCurl(spec);

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={methodId} className="text-xs font-semibold text-muted">
                        {t("method")}
                    </label>
                    <select
                        id={methodId}
                        dir="ltr"
                        value={spec.method}
                        onChange={(event) => set({ method: event.target.value })}
                        className={FIELD}
                    >
                        {METHODS.map((method) => (
                            <option key={method}>{method}</option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={urlId} className="text-xs font-semibold text-muted">
                        {t("url")}
                    </label>
                    <input
                        id={urlId}
                        dir="ltr"
                        type="url"
                        value={spec.url}
                        onChange={(event) => set({ url: event.target.value })}
                        placeholder="https://api.example.com/users"
                        autoComplete="off"
                        spellCheck={false}
                        className={FIELD}
                        data-tool-input=""
                    />
                </div>
            </div>

            <PairsEditor
                legend={t("query")}
                pairs={spec.query}
                onChange={(query) => set({ query })}
                locale={locale}
                namePlaceholder="page"
            />
            <PairsEditor
                legend={t("headers")}
                pairs={spec.headers}
                onChange={(headers) => set({ headers })}
                locale={locale}
                namePlaceholder="Accept"
            />

            <div className="flex flex-col gap-3">
                <Segmented<BodyKind>
                    legend={t("body")}
                    value={spec.bodyKind}
                    onChange={(bodyKind) => set({ bodyKind })}
                    options={[
                        { value: "none", label: t("none") },
                        { value: "json", label: "JSON" },
                        { value: "form", label: t("form") },
                        { value: "multipart", label: t("multipart") },
                        { value: "raw", label: t("raw") },
                    ]}
                />
                {(spec.bodyKind === "json" || spec.bodyKind === "raw") && (
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={bodyId} className="sr-only">
                            {t("bodyText")}
                        </label>
                        <textarea
                            id={bodyId}
                            dir="ltr"
                            rows={6}
                            value={spec.body}
                            onChange={(event) => set({ body: event.target.value })}
                            placeholder={spec.bodyKind === "json" ? '{"name": "Sara"}' : ""}
                            spellCheck={false}
                            className={`${FIELD} resize-y py-3`}
                        />
                    </div>
                )}
                {(spec.bodyKind === "form" || spec.bodyKind === "multipart") && (
                    <PairsEditor
                        legend={t("fields")}
                        pairs={spec.fields}
                        onChange={(fields) => set({ fields })}
                        locale={locale}
                        namePlaceholder="name"
                    />
                )}
            </div>

            <div className="flex flex-col gap-3">
                <Segmented<AuthKind>
                    legend={t("auth")}
                    value={spec.auth}
                    onChange={(auth) => set({ auth })}
                    options={[
                        { value: "none", label: t("none") },
                        { value: "basic", label: t("basic") },
                        { value: "bearer", label: t("bearer") },
                    ]}
                />
                {spec.auth === "basic" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                        <input
                            dir="ltr"
                            value={spec.user}
                            onChange={(event) => set({ user: event.target.value })}
                            placeholder={t("user")}
                            aria-label={t("user")}
                            autoComplete="off"
                            className={FIELD}
                        />
                        <input
                            dir="ltr"
                            value={spec.password}
                            onChange={(event) => set({ password: event.target.value })}
                            placeholder={t("password")}
                            aria-label={t("password")}
                            autoComplete="off"
                            className={FIELD}
                        />
                    </div>
                )}
                {spec.auth === "bearer" && (
                    <input
                        dir="ltr"
                        value={spec.token}
                        onChange={(event) => set({ token: event.target.value })}
                        placeholder={t("token")}
                        aria-label={t("token")}
                        autoComplete="off"
                        className={FIELD}
                    />
                )}
            </div>

            <fieldset>
                <legend className="mb-1 text-xs font-semibold text-muted">{t("options")}</legend>
                <div className="grid gap-x-6 sm:grid-cols-2">
                    <Checkbox
                        label={t("follow")}
                        checked={spec.follow}
                        onChange={(follow) => set({ follow })}
                    />
                    <Checkbox
                        label={t("insecure")}
                        checked={spec.insecure}
                        onChange={(insecure) => set({ insecure })}
                    />
                    <Checkbox
                        label={t("silent")}
                        checked={spec.silent}
                        onChange={(silent) => set({ silent })}
                    />
                    <Checkbox
                        label={t("include")}
                        checked={spec.include}
                        onChange={(include) => set({ include })}
                    />
                    <Checkbox
                        label={t("compressed")}
                        checked={spec.compressed}
                        onChange={(compressed) => set({ compressed })}
                    />
                    <Checkbox
                        label={t("multiline")}
                        checked={spec.multiline}
                        onChange={(multiline) => set({ multiline })}
                    />
                </div>
            </fieldset>

            <Pane
                label={t("command")}
                locale={locale}
                code
                value={output}
                readOnly
                placeholder={t("needUrl")}
                className="min-h-40"
                stats={false}
                actions={<CopyButton text={output} locale={locale} compact />}
                data-tool-output=""
            />
            {spec.insecure && <p className="text-sm text-muted">{t("insecureNote")}</p>}
            <p className="text-xs text-muted">{t("shellNote")}</p>
        </div>
    );
}

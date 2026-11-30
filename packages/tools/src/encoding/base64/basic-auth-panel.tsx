import { useId, useState } from "react";
import type { Locale } from "@handyweb/core";
import { toToolError, type ToolError, type ToolResult } from "@handyweb/core/runtime";
import { CopyButton, ErrorMessage, Ltr } from "@handyweb/core/ui";
import { basicAuthHeader, readBasicAuth } from "./basic-auth";
import { basicStrings } from "./i18n";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

function attempt<T>(run: () => T): ToolResult<T> {
    try {
        return { ok: true, value: run() };
    } catch (error) {
        return { ok: false, error: toToolError(error) };
    }
}

/** Makes and reads the value of an HTTP Basic Authorization header. */
export function BasicAuthPanel({ locale }: { locale: Locale }) {
    const t = (key: keyof typeof basicStrings) => basicStrings[key][locale];
    const [user, setUser] = useState("");
    const [password, setPassword] = useState("");
    const [header, setHeader] = useState("");
    const userId = useId();
    const passwordId = useId();
    const headerId = useId();

    const made =
        user === "" && password === "" ? null : attempt(() => basicAuthHeader(user, password));
    const read = header.trim() === "" ? null : attempt(() => readBasicAuth(header));
    const error: ToolError | null = made && !made.ok ? made.error : null;

    return (
        <div className="flex flex-col gap-6">
            <section className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold">{t("make")}</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={userId} className="text-xs font-semibold text-muted">
                            {t("user")}
                        </label>
                        <input
                            id={userId}
                            dir="ltr"
                            value={user}
                            onChange={(event) => setUser(event.target.value)}
                            autoComplete="off"
                            spellCheck={false}
                            className={FIELD}
                        />
                    </div>
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={passwordId} className="text-xs font-semibold text-muted">
                            {t("password")}
                        </label>
                        <input
                            id={passwordId}
                            dir="ltr"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            autoComplete="off"
                            spellCheck={false}
                            className={FIELD}
                        />
                    </div>
                </div>
                {error && <ErrorMessage error={error} locale={locale} />}
                {made?.ok && (
                    <div className="flex items-center gap-2 rounded-xl border border-border bg-bg px-4 py-2">
                        <Ltr
                            as="code"
                            className="min-w-0 flex-1 font-mono text-sm break-all"
                            data-basic-header=""
                        >
                            Authorization: {made.value}
                        </Ltr>
                        <CopyButton text={`Authorization: ${made.value}`} locale={locale} compact />
                    </div>
                )}
            </section>
            <section className="flex flex-col gap-3">
                <h2 className="text-sm font-semibold">{t("read")}</h2>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={headerId} className="text-xs font-semibold text-muted">
                        {t("header")}
                    </label>
                    <input
                        id={headerId}
                        dir="ltr"
                        value={header}
                        onChange={(event) => setHeader(event.target.value)}
                        placeholder="Authorization: Basic …"
                        autoComplete="off"
                        spellCheck={false}
                        className={FIELD}
                    />
                </div>
                {read && !read.ok && <ErrorMessage error={read.error} locale={locale} />}
                {read?.ok && (
                    <dl className="grid gap-x-4 gap-y-1 rounded-xl border border-border bg-bg px-4 py-2 text-sm sm:grid-cols-[auto_1fr]">
                        <dt className="text-muted">{t("user")}</dt>
                        <dd>
                            <bdi className="font-mono break-all">{read.value.user}</bdi>
                        </dd>
                        <dt className="text-muted">{t("password")}</dt>
                        <dd>
                            <bdi className="font-mono break-all">{read.value.password}</bdi>
                        </dd>
                    </dl>
                )}
            </section>
            <p className="rounded-xl border border-primary/40 bg-primary-soft px-4 py-2 text-sm">
                {t("warning")}
            </p>
        </div>
    );
}

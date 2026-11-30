import { useEffect, useId, useState } from "react";
import type { Locale } from "@handyweb/core";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import { Button, CopyButton, ErrorMessage, Pane } from "@handyweb/core/ui";
import { builderStrings } from "./i18n";
import { ALGORITHMS, signJwt, weakSecret, type Algorithm } from "./sign";

const FIELD =
    "w-full rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export function JwtBuilder({ locale }: { locale: Locale }) {
    const t = (key: keyof typeof builderStrings) => builderStrings[key][locale];
    const [alg, setAlg] = useState<Algorithm>("HS256");
    const [header, setHeader] = useState("");
    const [payload, setPayload] = useState('{\n  "sub": "1234567890",\n  "name": "Sara"\n}');
    const [key, setKey] = useState("");
    const [token, setToken] = useState("");
    const [error, setError] = useState<ToolError | null>(null);
    const algId = useId();
    const headerId = useId();
    const keyId = useId();
    const hmac = alg.startsWith("HS");

    // Each change signs again. Signing is quick, and the key stays in this component.
    useEffect(() => {
        if (key === "") return;
        let current = true;
        signJwt({ alg, payload, key, header }).then(
            (value) => {
                if (!current) return;
                setToken(value);
                setError(null);
            },
            (caught: unknown) => {
                if (!current) return;
                setToken("");
                setError(toToolError(caught));
            },
        );
        return () => {
            current = false;
        };
    }, [alg, payload, key, header]);
    // Without a key there is no token and no error.
    const shownToken = key === "" ? "" : token;
    const shownError = key === "" ? null : error;

    const addClaim = (claim: "iat" | "exp", offset: number) => {
        try {
            const object = JSON.parse(payload) as Record<string, unknown>;
            object[claim] = Math.floor(Date.now() / 1000) + offset;
            setPayload(JSON.stringify(object, null, 2));
        } catch {
            // The payload is not valid JSON; the error message already says so.
        }
    };

    return (
        <div className="flex flex-col gap-5">
            <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={algId} className="text-xs font-semibold text-muted">
                        {t("algorithm")}
                    </label>
                    <select
                        id={algId}
                        dir="ltr"
                        value={alg}
                        onChange={(event) => setAlg(event.target.value as Algorithm)}
                        className={`${FIELD} min-h-11`}
                    >
                        {ALGORITHMS.map((value) => (
                            <option key={value}>{value}</option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={headerId} className="text-xs font-semibold text-muted">
                        {t("extraHeader")}
                    </label>
                    <input
                        id={headerId}
                        dir="ltr"
                        value={header}
                        onChange={(event) => setHeader(event.target.value)}
                        placeholder='{"kid": "key-1"}'
                        autoComplete="off"
                        spellCheck={false}
                        className={`${FIELD} min-h-11`}
                    />
                </div>
            </div>
            <Pane
                label={t("payload")}
                locale={locale}
                code
                value={payload}
                stats={false}
                onChange={(event) => setPayload(event.target.value)}
                className="min-h-40"
                actions={
                    <>
                        <Button
                            variant="ghost"
                            className="min-h-9 px-3"
                            onClick={() => addClaim("iat", 0)}
                        >
                            + iat
                        </Button>
                        <Button
                            variant="ghost"
                            className="min-h-9 px-3"
                            onClick={() => addClaim("exp", 3600)}
                        >
                            + exp (1h)
                        </Button>
                    </>
                }
            />
            <div className="flex flex-col gap-1.5">
                <label htmlFor={keyId} className="text-xs font-semibold text-muted">
                    {hmac ? t("secret") : t("privateKey")}
                </label>
                <textarea
                    id={keyId}
                    dir="ltr"
                    rows={hmac ? 2 : 6}
                    value={key}
                    onChange={(event) => setKey(event.target.value)}
                    placeholder={hmac ? "" : "-----BEGIN PRIVATE KEY-----"}
                    autoComplete="off"
                    spellCheck={false}
                    className={`${FIELD} resize-y py-3`}
                    data-tool-key=""
                />
                {hmac && key !== "" && weakSecret(alg, key) && (
                    <p className="text-xs text-error">{t("weakSecret")}</p>
                )}
                <p className="text-xs text-muted">{t("keyNote")}</p>
            </div>
            {shownError && <ErrorMessage error={shownError} locale={locale} />}
            <Pane
                label={t("token")}
                locale={locale}
                code
                value={shownToken}
                readOnly
                stats={false}
                placeholder={t("needKey")}
                className="min-h-28 break-all"
                actions={<CopyButton text={shownToken} locale={locale} compact />}
                data-tool-token=""
            />
        </div>
    );
}

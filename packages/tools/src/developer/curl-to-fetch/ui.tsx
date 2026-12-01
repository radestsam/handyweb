import { useDeferredValue, useMemo, useState } from "react";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
import {
    CopyButton,
    ErrorMessage,
    Ltr,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { convertCurl, type CurlRequest, type Target } from "./logic";

const SECRET_HEADERS =
    /^(authorization|cookie|x-api-key|api-key|x-auth-token|proxy-authorization)$/i;

export default function CurlToFetch({ locale, presetOptions }: ToolUiProps) {
    const [target, setTarget] = useState<Target>(
        presetOptions?.["target"] === "python" ? "python" : "fetch",
    );
    const [input, setInput] = useState("");
    const deferredInput = useDeferredValue(input);
    const t = (key: keyof typeof strings) => strings[key][locale];

    const result = useMemo((): ToolResult<{ code: string; request: CurlRequest }> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return { ok: true, value: convertCurl(deferredInput, target) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput, target]);
    const value = result?.ok ? result.value : null;
    const output = value?.code ?? "";
    const request = value?.request;
    const hasCookie = request?.headers.some(([key]) => key.toLowerCase() === "cookie") ?? false;
    const hasSecret =
        request !== undefined &&
        (request.auth !== null || request.headers.some(([key]) => SECRET_HEADERS.test(key)));
    const notes =
        request &&
        (request.ignored.length > 0 || request.files.length > 0 || hasCookie || hasSecret);

    return (
        <div className="flex flex-col gap-6">
            <Segmented<Target>
                legend={t("target")}
                value={target}
                onChange={setTarget}
                options={[
                    { value: "fetch", label: t("fetch") },
                    { value: "python", label: t("python") },
                ]}
            />
            <div className="grid items-stretch gap-3 lg:grid-cols-2">
                <Pane
                    label={t("inputLabel")}
                    locale={locale}
                    code
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    placeholder={t("placeholder")}
                    className="min-h-72"
                    actions={
                        <>
                            <PasteButton locale={locale} onPaste={setInput} />
                            <PaneAction
                                icon="clear"
                                label={UI_STRINGS.clear[locale]}
                                onClick={() => setInput("")}
                                disabled={input === ""}
                            />
                        </>
                    }
                    data-tool-input=""
                />
                <Pane
                    label={`${UI_STRINGS.output[locale]}: ${target === "fetch" ? t("fetch") : t("python")}`}
                    locale={locale}
                    code
                    value={output}
                    readOnly
                    placeholder={UI_STRINGS.outputHere[locale]}
                    className="min-h-72"
                    actions={<CopyButton text={output} locale={locale} compact />}
                    data-tool-output=""
                />
            </div>
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {request && notes && (
                <section className="rounded-2xl border border-border bg-bg px-4 py-3 text-sm">
                    <h2 className="font-semibold">{t("notes")}</h2>
                    <ul className="mt-1 flex list-disc flex-col gap-1 ps-5">
                        {hasSecret && <li>{t("secret")}</li>}
                        {hasCookie && target === "fetch" && <li>{t("cookie")}</li>}
                        {request.files.length > 0 && (
                            <li>
                                {t("files")}{" "}
                                {request.files.map((file) => (
                                    <Ltr key={file} as="code" className="me-2 font-mono">
                                        {file}
                                    </Ltr>
                                ))}
                            </li>
                        )}
                        {request.ignored.length > 0 && (
                            <li>
                                {t("ignored")}{" "}
                                {request.ignored.map((option) => (
                                    <Ltr key={option} as="code" className="me-2 font-mono">
                                        {option}
                                    </Ltr>
                                ))}
                            </li>
                        )}
                    </ul>
                </section>
            )}
        </div>
    );
}

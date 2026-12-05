import { useId, useState } from "react";
import { CopyButton, Ltr, Pane, Segmented, type ToolUiProps } from "@handyweb/core/ui";
import { strings } from "./i18n";
import { DEFAULT_LIMITS, breadcrumb, summary, truncate, type Device } from "./logic";

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

export default function MetaDescriptionPreview({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [url, setUrl] = useState("");
    const [device, setDevice] = useState<Device>("desktop");
    const [titleLimit, setTitleLimit] = useState(String(DEFAULT_LIMITS.desktop.title));
    const [descriptionLimit, setDescriptionLimit] = useState(
        String(DEFAULT_LIMITS.desktop.description),
    );
    const titleId = useId();
    const descriptionId = useId();
    const urlId = useId();
    const titleLimitId = useId();
    const descriptionLimitId = useId();

    const pickDevice = (next: Device) => {
        setDevice(next);
        setTitleLimit(String(DEFAULT_LIMITS[next].title));
        setDescriptionLimit(String(DEFAULT_LIMITS[next].description));
    };
    const limit = (value: string, fallback: number) => {
        const number = Number.parseInt(value, 10);
        return Number.isFinite(number) && number > 0 ? Math.min(number, 1000) : fallback;
    };
    const titleCut = truncate(title, limit(titleLimit, DEFAULT_LIMITS[device].title));
    const descriptionCut = truncate(
        description,
        limit(descriptionLimit, DEFAULT_LIMITS[device].description),
    );
    const trail = breadcrumb(url);
    const shown = summary(titleCut, descriptionCut);
    const digits = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US");
    const status = (cut: boolean) => (cut ? t("tooLong") : t("fits"));

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <div className="flex items-baseline justify-between gap-3">
                        <label htmlFor={titleId} className="text-xs font-semibold text-muted">
                            {t("title")}
                        </label>
                        <span className="text-xs tabular-nums text-muted">
                            {digits.format(titleCut.length)} {t("characters")} ·{" "}
                            {status(titleCut.cut)}
                        </span>
                    </div>
                    <input
                        id={titleId}
                        dir="auto"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        autoComplete="off"
                        className={FIELD}
                        data-tool-input=""
                    />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <div className="flex items-baseline justify-between gap-3">
                        <label htmlFor={descriptionId} className="text-xs font-semibold text-muted">
                            {t("description")}
                        </label>
                        <span className="text-xs tabular-nums text-muted">
                            {digits.format(descriptionCut.length)} {t("characters")} ·{" "}
                            {status(descriptionCut.cut)}
                        </span>
                    </div>
                    <textarea
                        id={descriptionId}
                        dir="auto"
                        rows={3}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        className={`${FIELD} resize-y py-2`}
                    />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                    <label htmlFor={urlId} className="text-xs font-semibold text-muted">
                        {t("url")}
                    </label>
                    <input
                        id={urlId}
                        dir="ltr"
                        value={url}
                        onChange={(event) => setUrl(event.target.value)}
                        placeholder="https://example.com/page/"
                        autoComplete="off"
                        className={`${FIELD} font-mono`}
                    />
                </div>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Device>
                    legend={t("device")}
                    value={device}
                    onChange={pickDevice}
                    options={[
                        { value: "desktop", label: t("desktop") },
                        { value: "mobile", label: t("mobile") },
                    ]}
                />
                <div className="flex flex-col gap-1.5">
                    <label htmlFor={titleLimitId} className="text-xs font-semibold text-muted">
                        {t("titleLimit")}
                    </label>
                    <input
                        id={titleLimitId}
                        dir="ltr"
                        inputMode="numeric"
                        value={titleLimit}
                        onChange={(event) => setTitleLimit(event.target.value)}
                        className={`${FIELD} w-28`}
                    />
                </div>
                <div className="flex flex-col gap-1.5">
                    <label
                        htmlFor={descriptionLimitId}
                        className="text-xs font-semibold text-muted"
                    >
                        {t("descriptionLimit")}
                    </label>
                    <input
                        id={descriptionLimitId}
                        dir="ltr"
                        inputMode="numeric"
                        value={descriptionLimit}
                        onChange={(event) => setDescriptionLimit(event.target.value)}
                        className={`${FIELD} w-28`}
                    />
                </div>
            </div>
            {(title.trim() !== "" || description.trim() !== "") && (
                <section
                    aria-label={t("preview")}
                    className="flex flex-col gap-1 rounded-2xl border border-border bg-surface p-4"
                >
                    <h3 className="sr-only">{t("preview")}</h3>
                    {trail && (
                        <p className="text-xs text-muted">
                            <Ltr>{trail}</Ltr>
                        </p>
                    )}
                    <p dir="auto" className="text-lg font-semibold text-primary">
                        {titleCut.shown}
                    </p>
                    <p dir="auto" className="text-sm">
                        {descriptionCut.shown}
                    </p>
                    {(titleCut.cut || descriptionCut.cut) && (
                        <p dir="auto" className="mt-2 text-xs text-muted">
                            {t("cutOff")}{" "}
                            <span className="line-through">
                                {[titleCut.hidden, descriptionCut.hidden]
                                    .filter((part) => part !== "")
                                    .join(" | ")}
                            </span>
                        </p>
                    )}
                </section>
            )}
            <Pane
                label={t("shown")}
                locale={locale}
                value={shown}
                readOnly
                stats={false}
                dir="auto"
                className="min-h-24"
                actions={<CopyButton text={shown} locale={locale} compact />}
                data-tool-output=""
            />
        </div>
    );
}

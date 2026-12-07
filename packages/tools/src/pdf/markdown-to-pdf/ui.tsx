import {
    useDeferredValue,
    useEffect,
    useId,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
    type DragEvent,
    type RefObject,
} from "react";
import { toToolError, type ToolError } from "@handyweb/core/runtime";
import {
    Button,
    ErrorMessage,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { loadFontCss } from "./font-loaders";
import {
    boldWeight,
    DEFAULT_FONTS,
    fontById,
    fontsFor,
    fontStack,
    type FontEntry,
    type FontRole,
} from "./fonts";
import { strings } from "./i18n";
import {
    checkMarkdown,
    convertMarkdown,
    documentTitle,
    MAX_CHARS,
    MAX_FILE_BYTES,
    pageDirection,
    sheetVars,
    styleVars,
    type Direction,
    type Margin,
    type Options,
    type PageSize,
    type TextSize,
} from "./logic";
import "./markdown-to-pdf.css";
import { clearPrint, prepareFonts, printPage } from "./print";

/**
 * Sets CSS properties on an element from script. The page policy does not
 * allow a `style` attribute in the HTML, and React writes one when it builds
 * the page on the server. Setting the properties on the element after the
 * page loads uses the style object of the element, which the policy allows.
 */
function useCssProperties(ref: RefObject<HTMLElement | null>, properties: Record<string, string>) {
    const key = JSON.stringify(properties);
    useLayoutEffect(() => {
        const element = ref.current;
        if (!element) return;
        for (const [name, value] of Object.entries(JSON.parse(key) as Record<string, string>))
            element.style.setProperty(name, value);
    }, [ref, key]);
}

const SELECT =
    "min-h-11 w-full min-w-0 rounded-xl border border-border bg-surface-2/60 px-3 text-base text-text outline-none transition-[border-color,box-shadow] duration-200 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

/** A font choice. The closed select shows the chosen font in its own face. */
function FontSelect({
    font,
    role,
    label,
    scripts,
    onChange,
}: {
    font: FontEntry;
    role: FontRole;
    label: string;
    scripts: (font: FontEntry) => string;
    onChange: (id: string) => void;
}) {
    const id = useId();
    const select = useRef<HTMLSelectElement>(null);
    useCssProperties(select, {
        "font-family": fontStack(font),
        "font-weight": String(role === "heading" ? boldWeight(font) : 400),
    });
    return (
        <div className="flex min-w-0 flex-col gap-1.5">
            <label htmlFor={id} className="text-xs font-semibold text-muted">
                {label}
            </label>
            <select
                ref={select}
                id={id}
                value={font.id}
                onChange={(event) => onChange(event.target.value)}
                className={SELECT}
            >
                {fontsFor(role).map((entry) => (
                    <option key={entry.id} value={entry.id}>
                        {entry.label} ({scripts(entry)})
                    </option>
                ))}
            </select>
        </div>
    );
}

export default function MarkdownToPdf({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const fileInput = useRef<HTMLInputElement>(null);
    const [markdown, setMarkdown] = useState("");
    const [fileName, setFileName] = useState<string | null>(null);
    const [fonts, setFonts] = useState<Record<FontRole, string>>(DEFAULT_FONTS);
    const [pageSize, setPageSize] = useState<PageSize>("a4");
    const [margin, setMargin] = useState<Margin>("normal");
    const [textSize, setTextSize] = useState<TextSize>("medium");
    const [direction, setDirection] = useState<Direction>("auto");
    const [busy, setBusy] = useState(false);
    const [over, setOver] = useState(false);
    const [error, setError] = useState<ToolError | null>(null);

    const options: Options = { pageSize, margin, textSize, direction, fonts };
    const deferred = useDeferredValue(markdown);
    const converted = useMemo(() => convertMarkdown(deferred, direction), [deferred, direction]);
    const desk = useRef<HTMLDivElement>(null);
    useCssProperties(desk, { ...styleVars(options), ...sheetVars(options) });

    // Load the files of the chosen fonts, so the preview shows them.
    useEffect(() => {
        for (const id of new Set(Object.values(fonts))) void loadFontCss(id);
    }, [fonts]);
    // A print that is still open when the tool closes must not stay in the page.
    useEffect(() => clearPrint, []);

    const scriptLabel = (font: FontEntry) =>
        font.scripts
            .map((script) => t(script === "arabic" ? "scriptArabic" : "scriptLatin"))
            .join("/");

    const fontSelect = (role: FontRole, label: string) => {
        const font = fontById(fonts[role]) ?? (fontById(DEFAULT_FONTS[role]) as FontEntry);
        return (
            <FontSelect
                font={font}
                role={role}
                label={label}
                scripts={scriptLabel}
                onChange={(id) => setFonts({ ...fonts, [role]: id })}
            />
        );
    };

    const take = async (file: File | undefined) => {
        if (!file) return;
        setError(null);
        if (file.size > MAX_FILE_BYTES) {
            setError({ code: "too-large", message: strings.tooLarge });
            return;
        }
        try {
            setMarkdown((await file.text()).slice(0, MAX_CHARS + 1));
            setFileName(file.name);
        } catch (caught) {
            setError(toToolError(caught));
        }
    };

    const onDrop = (event: DragEvent<HTMLTextAreaElement>) => {
        event.preventDefault();
        setOver(false);
        void take(event.dataTransfer.files[0]);
    };

    const makePdf = async () => {
        setBusy(true);
        setError(null);
        try {
            checkMarkdown(markdown);
            const result = convertMarkdown(markdown, direction);
            await prepareFonts(options, markdown);
            printPage(result.html, documentTitle(markdown, fileName), options);
        } catch (caught) {
            setError(toToolError(caught));
        } finally {
            setBusy(false);
        }
    };

    const number = new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en");

    return (
        <div className="flex flex-col gap-7">
            <div className="grid gap-4 lg:grid-cols-2">
                <div className="flex h-[26rem] min-w-0 lg:h-[36rem] [&>*]:flex-1">
                    <Pane
                        label={fileName ?? t("markdown")}
                        locale={locale}
                        value={markdown}
                        onChange={(event) => {
                            setMarkdown(event.target.value);
                            setError(null);
                        }}
                        onDragOver={(event) => {
                            event.preventDefault();
                            setOver(true);
                        }}
                        onDragLeave={() => setOver(false)}
                        onDrop={onDrop}
                        placeholder={t("placeholder")}
                        className={
                            over
                                ? "min-h-64 bg-primary-soft lg:min-h-[28rem]"
                                : "min-h-64 lg:min-h-[28rem]"
                        }
                        actions={
                            <span className="contents [&_span]:whitespace-nowrap">
                                <PaneAction
                                    icon="file"
                                    label={t("openFile")}
                                    onClick={() => fileInput.current?.click()}
                                />
                                <PasteButton locale={locale} onPaste={setMarkdown} />
                                <PaneAction
                                    icon="clear"
                                    label={UI_STRINGS.clear[locale]}
                                    onClick={() => {
                                        setMarkdown("");
                                        setFileName(null);
                                    }}
                                    disabled={markdown === ""}
                                />
                            </span>
                        }
                        data-tool-input=""
                    />
                </div>
                <input
                    ref={fileInput}
                    type="file"
                    accept=".md,.markdown,.txt,text/markdown,text/plain"
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={(event) => {
                        void take(event.target.files?.[0]);
                        event.target.value = "";
                    }}
                />
                <section
                    aria-label={t("preview")}
                    className="flex h-[26rem] min-w-0 flex-col overflow-hidden rounded-2xl border border-border bg-surface-2/60 lg:h-[36rem]"
                >
                    <div className="flex min-h-11 items-center border-b border-border/70 px-4">
                        <h2 className="text-xs font-semibold text-muted">{t("preview")}</h2>
                    </div>
                    <div ref={desk} className="hw-desk min-h-0 flex-1">
                        <div className="hw-sheet">
                            <div
                                className="hw-md hw-md-preview"
                                dir={pageDirection(direction)}
                                data-tool-preview=""
                                {...(converted.html === ""
                                    ? {}
                                    : { dangerouslySetInnerHTML: { __html: converted.html } })}
                            >
                                {converted.html === "" ? (
                                    <p className="hw-md-empty" dir="auto">
                                        {t("previewEmpty")}
                                    </p>
                                ) : undefined}
                            </div>
                        </div>
                    </div>
                </section>
            </div>
            {converted.blockedImages > 0 && (
                <p className="text-xs text-muted" role="status">
                    {t("blocked")} ({number.format(converted.blockedImages)})
                </p>
            )}
            <div className="flex flex-col gap-6 border-t border-border pt-7">
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {fontSelect("body", t("bodyFont"))}
                    {fontSelect("heading", t("headingFont"))}
                    {fontSelect("code", t("codeFont"))}
                </div>
                <div className="flex flex-wrap items-end gap-x-6 gap-y-5">
                    <Segmented<PageSize>
                        legend={t("pageSize")}
                        value={pageSize}
                        onChange={setPageSize}
                        options={[
                            { value: "a4", label: t("a4") },
                            { value: "letter", label: t("letter") },
                        ]}
                    />
                    <Segmented<Margin>
                        legend={t("margin")}
                        value={margin}
                        onChange={setMargin}
                        options={[
                            { value: "narrow", label: t("narrow") },
                            { value: "normal", label: t("normal") },
                            { value: "wide", label: t("wide") },
                        ]}
                    />
                    <Segmented<TextSize>
                        legend={t("textSize")}
                        value={textSize}
                        onChange={setTextSize}
                        options={[
                            { value: "small", label: t("small") },
                            { value: "medium", label: t("medium") },
                            { value: "large", label: t("large") },
                        ]}
                    />
                    <Segmented<Direction>
                        legend={t("direction")}
                        value={direction}
                        onChange={setDirection}
                        options={[
                            { value: "auto", label: t("auto") },
                            { value: "rtl", label: t("rtl") },
                            { value: "ltr", label: t("ltr") },
                        ]}
                    />
                    <Button
                        variant="primary"
                        className="min-h-12 px-8 text-base sm:ms-auto"
                        onClick={() => void makePdf()}
                        disabled={busy || markdown.trim() === ""}
                        data-tool-run=""
                    >
                        {busy ? t("preparing") : t("print")}
                    </Button>
                </div>
            </div>
            {error && <ErrorMessage error={error} locale={locale} />}
            <p className="border-t border-border pt-4 text-xs text-muted">{t("credits")}</p>
        </div>
    );
}

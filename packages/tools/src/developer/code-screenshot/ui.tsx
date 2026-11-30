import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import {
    Button,
    Checkbox,
    Pane,
    PaneAction,
    PasteButton,
    Segmented,
    UI_STRINGS,
    type ToolUiProps,
} from "@handyweb/core/ui";
import { strings } from "./i18n";
import { layout, THEMES, tokenize, type Layout, type Theme } from "./logic";

const FONT = "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace";
/** Pixels in the image for each CSS pixel, so the PNG stays sharp. */
const SCALE = 2;
const MAX_LINES = 300;

const BACKGROUNDS = ["#6d28d9", "#0ea5e9", "#f97316", "#10b981", "#111827", "#f1f5f9"];

export default function CodeScreenshot({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [code, setCode] = useState("");
    const [title, setTitle] = useState("index.ts");
    const [theme, setTheme] = useState<Theme>("dark");
    const [background, setBackground] = useState(BACKGROUNDS[0] as string);
    const [padding, setPadding] = useState("48");
    const [fontSize, setFontSize] = useState("16");
    const [lineNumbers, setLineNumbers] = useState(true);
    const [frame, setFrame] = useState(true);
    const canvas = useRef<HTMLCanvasElement>(null);
    const titleId = useId();
    const deferredCode = useDeferredValue(code);
    const size = Number(fontSize);
    const lines = useMemo(() => tokenize(deferredCode).slice(0, MAX_LINES), [deferredCode]);

    // The measurements need a canvas, so they exist only in the browser.
    const box = useMemo((): Layout | null => {
        if (deferredCode.trim() === "" || typeof document === "undefined") return null;
        const context = document.createElement("canvas").getContext("2d");
        if (!context) return null;
        context.font = `${size}px ${FONT}`;
        const textWidth = Math.max(
            ...lines.map(
                (tokens) => context.measureText(tokens.map((token) => token.text).join("")).width,
            ),
            size * 10,
        );
        return layout({
            lines: lines.length,
            textWidth,
            fontSize: size,
            padding: Number(padding),
            lineNumbers,
            numberWidth: context.measureText(String(lines.length)).width,
            frame,
        });
    }, [deferredCode, lines, size, padding, lineNumbers, frame]);

    useEffect(() => {
        const element = canvas.current;
        const context = element?.getContext("2d");
        if (!element || !context || !box) return;
        const colors = THEMES[theme];
        element.width = box.width * SCALE;
        element.height = box.height * SCALE;
        context.setTransform(SCALE, 0, 0, SCALE, 0, 0);
        context.fillStyle = background;
        context.fillRect(0, 0, box.width, box.height);
        context.fillStyle = colors.background;
        context.beginPath();
        context.roundRect(box.box.x, box.box.y, box.box.width, box.box.height, 12);
        context.fill();
        if (box.titleBar) {
            ["#ff5f57", "#febc2e", "#28c840"].forEach((color, index) => {
                context.fillStyle = color;
                context.beginPath();
                context.arc(
                    box.box.x + 20 + index * 20,
                    box.box.y + box.titleBar / 2,
                    6,
                    0,
                    Math.PI * 2,
                );
                context.fill();
            });
            if (title.trim()) {
                context.font = `${Math.round(size * 0.8)}px ${FONT}`;
                context.fillStyle = colors.comment;
                context.textAlign = "center";
                context.textBaseline = "middle";
                context.fillText(
                    title.trim(),
                    box.box.x + box.box.width / 2,
                    box.box.y + box.titleBar / 2,
                );
                context.textAlign = "start";
            }
        }
        context.font = `${size}px ${FONT}`;
        context.textBaseline = "top";
        context.direction = "ltr";
        lines.forEach((tokens, index) => {
            const y = box.codeY + index * box.lineHeight + (box.lineHeight - size) / 2;
            if (lineNumbers) {
                context.fillStyle = colors.lineNumber;
                context.textAlign = "right";
                context.fillText(String(index + 1), box.codeX - size, y);
                context.textAlign = "left";
            }
            let x = box.codeX;
            for (const token of tokens) {
                context.fillStyle = colors[token.kind];
                context.fillText(token.text, x, y);
                x += context.measureText(token.text).width;
            }
        });
    }, [box, lines, theme, background, title, size, lineNumbers]);

    const download = () =>
        canvas.current?.toBlob((blob) => {
            if (blob) downloadBlob(blob, `${title.trim().replace(/\.[^.]+$/, "") || "code"}.png`);
        }, "image/png");

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={t("code")}
                locale={locale}
                code
                value={code}
                onChange={(event) => setCode(event.target.value)}
                placeholder={UI_STRINGS.inputHere[locale]}
                className="min-h-48"
                actions={
                    <>
                        <PasteButton locale={locale} onPaste={setCode} />
                        <PaneAction
                            icon="clear"
                            label={UI_STRINGS.clear[locale]}
                            onClick={() => setCode("")}
                            disabled={code === ""}
                        />
                    </>
                }
                data-tool-input=""
            />
            <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
                <Segmented<Theme>
                    legend={t("theme")}
                    value={theme}
                    onChange={setTheme}
                    options={[
                        { value: "dark", label: t("dark") },
                        { value: "light", label: t("light") },
                    ]}
                />
                <Segmented<string>
                    legend={t("padding")}
                    value={padding}
                    onChange={setPadding}
                    options={["16", "48", "96"].map((value) => ({ value, label: value }))}
                />
                <Segmented<string>
                    legend={t("fontSize")}
                    value={fontSize}
                    onChange={setFontSize}
                    options={["14", "16", "20"].map((value) => ({ value, label: value }))}
                />
            </div>
            <fieldset>
                <legend className="mb-2 text-xs font-semibold text-muted">{t("background")}</legend>
                <div className="flex flex-wrap items-center gap-2">
                    {BACKGROUNDS.map((color) => (
                        <button
                            key={color}
                            type="button"
                            aria-label={color}
                            aria-pressed={background === color}
                            onClick={() => setBackground(color)}
                            className={`size-9 rounded-full border-2 ${background === color ? "border-focus" : "border-border"} ${{ "#6d28d9": "bg-[#6d28d9]", "#0ea5e9": "bg-[#0ea5e9]", "#f97316": "bg-[#f97316]", "#10b981": "bg-[#10b981]", "#111827": "bg-[#111827]", "#f1f5f9": "bg-[#f1f5f9]" }[color]}`}
                        />
                    ))}
                    <input
                        type="color"
                        value={background}
                        onChange={(event) => setBackground(event.target.value)}
                        aria-label={t("custom")}
                        className="h-9 w-12 rounded-lg border border-border bg-transparent"
                    />
                </div>
            </fieldset>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Checkbox
                    label={t("lineNumbers")}
                    checked={lineNumbers}
                    onChange={setLineNumbers}
                />
                <Checkbox label={t("frame")} checked={frame} onChange={setFrame} />
                {frame && (
                    <div className="flex flex-col gap-1.5">
                        <label htmlFor={titleId} className="text-xs font-semibold text-muted">
                            {t("title")}
                        </label>
                        <input
                            id={titleId}
                            dir="ltr"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            className="min-h-11 rounded-xl border border-border bg-surface-2/60 px-3 font-mono text-sm text-text outline-none focus-visible:border-focus"
                        />
                    </div>
                )}
            </div>
            {box && (
                <section className="flex flex-col gap-3">
                    <div className="overflow-auto rounded-2xl border border-border bg-bg p-3">
                        <canvas
                            ref={canvas}
                            role="img"
                            aria-label={t("preview")}
                            className="h-auto max-w-full"
                            width={box.width * SCALE}
                            height={box.height * SCALE}
                        />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-muted">
                            {box.width * SCALE} × {box.height * SCALE} px
                            {lines.length >= MAX_LINES ? ` · ${t("tooLong")}` : ""}
                        </p>
                        <Button variant="primary" onClick={download}>
                            {t("download")}
                        </Button>
                    </div>
                </section>
            )}
            <input
                type="hidden"
                readOnly
                value={box ? `${box.width * SCALE}x${box.height * SCALE}` : ""}
                data-tool-output=""
            />
        </div>
    );
}

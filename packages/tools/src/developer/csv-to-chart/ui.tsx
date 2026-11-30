import { useDeferredValue, useEffect, useId, useMemo, useRef, useState } from "react";
import { downloadBlob } from "@handyweb/core/files";
import { toToolError, type ToolResult } from "@handyweb/core/runtime";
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
import { strings } from "./i18n";
import {
    formatNumber,
    niceScale,
    PALETTE,
    readChartData,
    type ChartData,
    type ChartKind,
} from "./logic";

const WIDTH = 960;
const HEIGHT = 540;
const SCALE = 2;
const FONT = "system-ui, -apple-system, 'Segoe UI', Tahoma, sans-serif";

type Background = "white" | "dark";

function draw(
    context: CanvasRenderingContext2D,
    data: ChartData,
    kind: ChartKind,
    title: string,
    background: Background,
    locale: "fa" | "en",
) {
    const text = background === "white" ? "#1f2937" : "#e5e7eb";
    const grid = background === "white" ? "#e5e7eb" : "#374151";
    context.fillStyle = background === "white" ? "#ffffff" : "#111827";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    context.direction = locale === "fa" ? "rtl" : "ltr";
    context.textBaseline = "middle";
    const top = title.trim() ? 64 : 32;
    if (title.trim()) {
        context.fillStyle = text;
        context.font = `600 22px ${FONT}`;
        context.textAlign = "center";
        context.fillText(title.trim(), WIDTH / 2, 30);
    }
    // Legend
    context.font = `14px ${FONT}`;
    const legendY = HEIGHT - 22;
    let legendX = 24;
    const items =
        kind === "pie"
            ? data.labels.map((label, i) => ({
                  name: label,
                  color: PALETTE[i % PALETTE.length] as string,
              }))
            : data.series.map((s, i) => ({
                  name: s.name,
                  color: PALETTE[i % PALETTE.length] as string,
              }));
    context.textAlign = "left";
    for (const item of items.slice(0, 12)) {
        context.fillStyle = item.color;
        context.fillRect(legendX, legendY - 6, 12, 12);
        context.fillStyle = text;
        context.direction = "ltr";
        const width = context.measureText(item.name).width;
        context.fillText(item.name, legendX + 18, legendY);
        legendX += width + 40;
    }
    const bottom = HEIGHT - 60;

    if (kind === "pie") {
        const values = (data.series[0]?.values ?? []).map((v) => Math.max(0, v));
        const total = values.reduce((sum, v) => sum + v, 0) || 1;
        const radius = Math.min(WIDTH, bottom - top) / 2 - 10;
        const cx = WIDTH / 2;
        const cy = (top + bottom) / 2;
        let angle = -Math.PI / 2;
        values.forEach((value, i) => {
            const slice = (value / total) * Math.PI * 2;
            context.beginPath();
            context.moveTo(cx, cy);
            context.arc(cx, cy, radius, angle, angle + slice);
            context.closePath();
            context.fillStyle = PALETTE[i % PALETTE.length] as string;
            context.fill();
            if (slice > 0.25) {
                const mid = angle + slice / 2;
                context.fillStyle = "#ffffff";
                context.font = `600 14px ${FONT}`;
                context.textAlign = "center";
                context.fillText(
                    `${formatNumber((value / total) * 100, locale)}%`,
                    cx + Math.cos(mid) * radius * 0.65,
                    cy + Math.sin(mid) * radius * 0.65,
                );
            }
            angle += slice;
        });
        return;
    }

    const all = data.series.flatMap((s) => s.values);
    const scale = niceScale(Math.min(...all), Math.max(...all));
    const left = 72;
    const right = WIDTH - 24;
    const y = (value: number) =>
        bottom - ((value - scale.min) / (scale.max - scale.min)) * (bottom - top);
    context.font = `13px ${FONT}`;
    context.textAlign = "right";
    context.direction = "ltr";
    for (let v = scale.min; v <= scale.max + scale.step / 2; v += scale.step) {
        context.strokeStyle = grid;
        context.beginPath();
        context.moveTo(left, y(v));
        context.lineTo(right, y(v));
        context.stroke();
        context.fillStyle = text;
        context.fillText(formatNumber(v, locale), left - 8, y(v));
    }
    const count = data.labels.length;
    const band = (right - left) / count;
    context.textAlign = "center";
    const labelEvery = Math.ceil(count / 20);
    data.labels.forEach((label, i) => {
        if (i % labelEvery !== 0) return;
        context.fillStyle = text;
        context.fillText(
            label.length > 14 ? `${label.slice(0, 13)}…` : label,
            left + band * (i + 0.5),
            bottom + 14,
        );
    });
    if (kind === "bar") {
        const width = (band * 0.8) / data.series.length;
        data.series.forEach((series, s) => {
            context.fillStyle = PALETTE[s % PALETTE.length] as string;
            series.values.forEach((value, i) => {
                const x = left + band * i + band * 0.1 + width * s;
                const y0 = y(Math.max(0, scale.min));
                context.fillRect(
                    x,
                    Math.min(y(value), y0),
                    Math.max(width - 2, 1),
                    Math.abs(y0 - y(value)),
                );
            });
        });
    } else {
        data.series.forEach((series, s) => {
            context.strokeStyle = PALETTE[s % PALETTE.length] as string;
            context.lineWidth = 3;
            context.beginPath();
            series.values.forEach((value, i) => {
                const x = left + band * (i + 0.5);
                if (i === 0) context.moveTo(x, y(value));
                else context.lineTo(x, y(value));
            });
            context.stroke();
            context.lineWidth = 1;
        });
    }
}

export default function CsvToChart({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [input, setInput] = useState("");
    const [kind, setKind] = useState<ChartKind>("bar");
    const [title, setTitle] = useState("");
    const [background, setBackground] = useState<Background>("white");
    const canvas = useRef<HTMLCanvasElement>(null);
    const titleId = useId();
    const deferredInput = useDeferredValue(input);

    const result = useMemo((): ToolResult<ChartData> | null => {
        if (deferredInput.trim() === "") return null;
        try {
            return { ok: true, value: readChartData(deferredInput) };
        } catch (error) {
            return { ok: false, error: toToolError(error) };
        }
    }, [deferredInput]);
    const data = result?.ok ? result.value : null;

    useEffect(() => {
        const context = canvas.current?.getContext("2d");
        if (!context || !data) return;
        context.setTransform(SCALE, 0, 0, SCALE, 0, 0);
        draw(context, data, kind, title, background, locale);
    }, [data, kind, title, background, locale]);

    return (
        <div className="flex flex-col gap-6">
            <Pane
                label={`${UI_STRINGS.input[locale]}: CSV`}
                locale={locale}
                code
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder={"month,sales\nJan,120\nFeb,150"}
                className="min-h-40"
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
            <div className="flex flex-wrap items-end gap-x-6 gap-y-4">
                <Segmented<ChartKind>
                    legend={t("kind")}
                    value={kind}
                    onChange={setKind}
                    options={[
                        { value: "bar", label: t("bar") },
                        { value: "line", label: t("line") },
                        { value: "pie", label: t("pie") },
                    ]}
                />
                <Segmented<Background>
                    legend={t("background")}
                    value={background}
                    onChange={setBackground}
                    options={[
                        { value: "white", label: t("white") },
                        { value: "dark", label: t("dark") },
                    ]}
                />
                <div className="flex min-w-56 flex-1 flex-col gap-1.5">
                    <label htmlFor={titleId} className="text-xs font-semibold text-muted">
                        {t("title")}
                    </label>
                    <input
                        id={titleId}
                        dir="auto"
                        value={title}
                        onChange={(event) => setTitle(event.target.value)}
                        className="min-h-11 rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none focus-visible:border-focus"
                    />
                </div>
            </div>
            {result && !result.ok && <ErrorMessage error={result.error} locale={locale} />}
            {data && (
                <section className="flex flex-col gap-3">
                    <div className="overflow-auto rounded-2xl border border-border bg-bg p-3">
                        <canvas
                            ref={canvas}
                            width={WIDTH * SCALE}
                            height={HEIGHT * SCALE}
                            role="img"
                            aria-label={`${t("chart")}: ${data.series.map((s) => s.name).join(", ")}`}
                            className="h-auto w-full"
                        />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs text-muted">
                            {kind === "pie" ? t("pieNote") : t("note")}
                        </p>
                        <Button
                            variant="primary"
                            onClick={() =>
                                canvas.current?.toBlob((blob) => {
                                    if (blob) downloadBlob(blob, "chart.png");
                                }, "image/png")
                            }
                        >
                            {t("download")}
                        </Button>
                    </div>
                </section>
            )}
            <input
                type="hidden"
                readOnly
                value={data ? `${data.labels.length}x${data.series.length}` : ""}
                data-tool-output=""
            />
        </div>
    );
}

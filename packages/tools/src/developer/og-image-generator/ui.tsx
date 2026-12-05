import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { downloadBlob } from "@handyweb/core/files";
import { Button, Segmented, type ToolUiProps } from "@handyweb/core/ui";
import { strings } from "./i18n";
import { SIZES, contrast, fileName, fitTitle, isRtl, type Size } from "./logic";

const FONT = '"Estedad HW", "Noto Sans HW", system-ui, -apple-system, "Segoe UI", sans-serif';

const FIELD =
    "min-h-11 w-full rounded-xl border border-border bg-surface-2/60 px-3 text-sm text-text outline-none transition-[border-color,box-shadow] duration-200 placeholder:text-muted/80 focus-visible:border-focus focus-visible:shadow-[0_0_0_4px_var(--hw-glow)]";

type Style = "solid" | "gradient" | "stripe";

interface Palette {
    background: string;
    background2: string;
    text: string;
    accent: string;
}

const PALETTES: readonly Palette[] = [
    { background: "#0f172a", background2: "#1e3a8a", text: "#ffffff", accent: "#38bdf8" },
    { background: "#ffffff", background2: "#e0f2fe", text: "#0f172a", accent: "#1a73e8" },
    { background: "#14532d", background2: "#166534", text: "#f0fdf4", accent: "#facc15" },
    { background: "#4c1d95", background2: "#be185d", text: "#ffffff", accent: "#fde68a" },
    { background: "#fef3c7", background2: "#fde68a", text: "#451a03", accent: "#b45309" },
];

function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
    const id = useId();
    return (
        <div className="flex flex-col gap-1.5">
            <label htmlFor={id} className="text-xs font-semibold text-muted">
                {label}
            </label>
            {children(id)}
        </div>
    );
}

export default function OgImageGenerator({ locale }: ToolUiProps) {
    const t = (key: keyof typeof strings) => strings[key][locale];
    const [title, setTitle] = useState("");
    const [subtitle, setSubtitle] = useState("");
    const [brand, setBrand] = useState("");
    const [sizeId, setSizeId] = useState<Size["id"]>("og");
    const [style, setStyle] = useState<Style>("gradient");
    const [colors, setColors] = useState<Palette>(PALETTES[0] as Palette);
    const [cut, setCut] = useState(false);
    // The fonts of the site load when they are first used. A new value redraws the canvas.
    const [fontsReady, setFontsReady] = useState(0);
    const canvas = useRef<HTMLCanvasElement>(null);
    const size = SIZES.find((item) => item.id === sizeId) as Size;

    useEffect(() => {
        const sample = `${title} ${subtitle} ${brand}`;
        Promise.all([
            document.fonts.load(`700 64px "Estedad HW"`, sample),
            document.fonts.load(`400 32px "Estedad HW"`, sample),
        ])
            .then(() => setFontsReady((value) => value + 1))
            .catch(() => undefined);
    }, [title, subtitle, brand]);

    useEffect(() => {
        const element = canvas.current;
        const context = element?.getContext("2d");
        if (!element || !context) return;
        const { width, height } = size;
        element.width = width;
        element.height = height;

        if (style === "gradient") {
            const gradient = context.createLinearGradient(0, 0, width, height);
            gradient.addColorStop(0, colors.background);
            gradient.addColorStop(1, colors.background2);
            context.fillStyle = gradient;
        } else context.fillStyle = colors.background;
        context.fillRect(0, 0, width, height);

        const padding = Math.round(width * 0.08);
        const rtl = isRtl(title || subtitle || brand);
        const edge = rtl ? width - padding : padding;
        const stripe = style === "stripe" ? 24 : 0;
        if (stripe) {
            context.fillStyle = colors.accent;
            context.fillRect(rtl ? width - stripe : 0, 0, stripe, height);
        }
        context.direction = rtl ? "rtl" : "ltr";
        context.textAlign = rtl ? "right" : "left";
        context.textBaseline = "alphabetic";
        const maxWidth = width - padding * 2 - stripe;
        const x = edge + (rtl ? -stripe : stripe);

        const measure = (text: string, px: number) => {
            context.font = `700 ${px}px ${FONT}`;
            return context.measureText(text).width;
        };
        const titleText = title.trim() || "";
        const hasSub = subtitle.trim() !== "";
        const brandSize = 34;
        // The text block sits between the top margin and the site name.
        const top = Math.round(padding * 0.7);
        const bottom = Math.round(height - padding * 0.7 - (brand.trim() ? brandSize + 28 : 0));
        const subSizeOf = (px: number) => Math.max(28, Math.round(px * 0.45));
        const blockOf = (px: number, lines: number) =>
            lines * Math.round(px * 1.3) + (hasSub ? 24 + 2 * Math.round(subSizeOf(px) * 1.45) : 0);
        const fit = fitTitle(
            titleText,
            maxWidth,
            3,
            measure,
            height > width * 0.8 ? 104 : 88,
            40,
            (px, lines) => blockOf(px, lines) <= bottom - top,
        );
        setCut(fit.wrapped.truncated);
        const titleLine = Math.round(fit.size * 1.3);
        const subSize = subSizeOf(fit.size);
        const subLine = Math.round(subSize * 1.45);
        context.font = `400 ${subSize}px ${FONT}`;
        const sub = hasSub
            ? fitTitle(
                  subtitle.trim(),
                  maxWidth,
                  2,
                  (text) => context.measureText(text).width,
                  subSize,
                  subSize,
              ).wrapped.lines
            : [];
        const blockHeight =
            fit.wrapped.lines.length * titleLine + (sub.length ? 24 + sub.length * subLine : 0);
        let y = top + Math.round((bottom - top - blockHeight) / 2) + Math.round(fit.size);

        context.fillStyle = colors.text;
        context.font = `700 ${fit.size}px ${FONT}`;
        for (const line of fit.wrapped.lines) {
            context.fillText(line, x, y);
            y += titleLine;
        }
        y += 24 - Math.round((titleLine - fit.size) / 2);
        context.globalAlpha = 0.82;
        context.font = `400 ${subSize}px ${FONT}`;
        for (const line of sub) {
            context.fillText(line, x, y);
            y += subLine;
        }
        context.globalAlpha = 1;

        if (brand.trim()) {
            context.font = `700 ${brandSize}px ${FONT}`;
            context.fillStyle = colors.accent;
            context.fillText(brand.trim(), x, height - top);
        }
    }, [title, subtitle, brand, size, style, colors, fontsReady]);

    const ratio = contrast(colors.text, colors.background);
    const ratio2 = style === "gradient" ? contrast(colors.text, colors.background2) : ratio;
    const lowContrast = Math.min(ratio, ratio2) < 4.5;
    const ready = title.trim() !== "";
    const download = () =>
        canvas.current?.toBlob((blob) => {
            if (blob) downloadBlob(blob, fileName(title));
        }, "image/png");
    const color = (key: keyof Palette, label: string) => (
        <Field label={label}>
            {(id) => (
                <input
                    id={id}
                    type="color"
                    value={colors[key]}
                    onChange={(event) => setColors({ ...colors, [key]: event.target.value })}
                    className="h-11 w-full rounded-lg border border-border bg-transparent"
                />
            )}
        </Field>
    );

    return (
        <div className="flex flex-col gap-6">
            <div className="grid gap-3 sm:grid-cols-2">
                <Field label={t("title")}>
                    {(id) => (
                        <input
                            id={id}
                            dir="auto"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                            autoComplete="off"
                            className={FIELD}
                            data-tool-input=""
                        />
                    )}
                </Field>
                <Field label={t("brand")}>
                    {(id) => (
                        <input
                            id={id}
                            dir="auto"
                            value={brand}
                            onChange={(event) => setBrand(event.target.value)}
                            autoComplete="off"
                            className={FIELD}
                        />
                    )}
                </Field>
                <div className="sm:col-span-2">
                    <Field label={t("subtitle")}>
                        {(id) => (
                            <input
                                id={id}
                                dir="auto"
                                value={subtitle}
                                onChange={(event) => setSubtitle(event.target.value)}
                                autoComplete="off"
                                className={FIELD}
                            />
                        )}
                    </Field>
                </div>
            </div>
            <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
                <Segmented<Size["id"]>
                    legend={t("size")}
                    value={sizeId}
                    onChange={setSizeId}
                    options={SIZES.map((item) => ({ value: item.id, label: t(item.id) }))}
                />
                <Segmented<Style>
                    legend={t("style")}
                    value={style}
                    onChange={setStyle}
                    options={(["solid", "gradient", "stripe"] as const).map((value) => ({
                        value,
                        label: t(value),
                    }))}
                />
            </div>
            <fieldset>
                <legend className="mb-2 text-xs font-semibold text-muted">{t("palettes")}</legend>
                <div className="flex flex-wrap gap-2">
                    {PALETTES.map((palette, index) => (
                        <button
                            key={index}
                            type="button"
                            onClick={() => setColors(palette)}
                            aria-label={`${t("palettes")} ${index + 1}`}
                            aria-pressed={JSON.stringify(palette) === JSON.stringify(colors)}
                            className="size-11 overflow-hidden rounded-full border-2 border-border aria-pressed:border-focus"
                        >
                            <svg viewBox="0 0 2 2" className="size-full" aria-hidden="true">
                                <rect width="2" height="2" fill={palette.background} />
                                <rect y="1" width="2" height="1" fill={palette.accent} />
                            </svg>
                        </button>
                    ))}
                </div>
            </fieldset>
            <div className="grid gap-3 sm:grid-cols-4">
                {color("background", t("background"))}
                {color("background2", t("background2"))}
                {color("text", t("text"))}
                {color("accent", t("accent"))}
            </div>
            {ready && (lowContrast || cut) && (
                <ul className="list-disc rounded-2xl border border-primary/40 bg-primary-soft py-3 ps-8 pe-4 text-sm">
                    {lowContrast && <li>{t("lowContrast")}</li>}
                    {cut && <li>{t("cut")}</li>}
                </ul>
            )}
            <section className="flex flex-col gap-3">
                <div className="overflow-auto rounded-2xl border border-border bg-bg p-3">
                    <canvas
                        ref={canvas}
                        role="img"
                        aria-label={t("preview")}
                        className="h-auto max-w-full"
                        width={size.width}
                        height={size.height}
                    />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-muted" dir="ltr">
                        {size.width} × {size.height} px
                    </p>
                    <Button variant="primary" disabled={!ready} onClick={download}>
                        {t("download")}
                    </Button>
                </div>
            </section>
            <input
                type="hidden"
                readOnly
                value={ready ? `${size.width}x${size.height}` : ""}
                data-tool-output=""
            />
        </div>
    );
}

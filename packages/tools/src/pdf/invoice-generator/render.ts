import { ToolFailure } from "@handyweb/core/runtime";
import {
    computeTotals,
    isRtl,
    layoutInvoice,
    PAGE,
    PIXELS_PER_POINT,
    PRESETS,
    type Invoice,
    type Op,
} from "./logic";

const noCanvas = () =>
    new ToolFailure("unsupported", {
        fa: "مرورگر Canvas ندارد.",
        en: "The browser has no canvas.",
    });

/**
 * Draws the invoice on canvas pages and returns one PNG for each page. The
 * browser shapes the text with the site font, so Persian letters join
 * correctly. A Persian invoice is mirrored: the start side is the right side.
 */
export async function renderInvoice(invoice: Invoice): Promise<Uint8Array[]> {
    const scale = PIXELS_PER_POINT;
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    const font = (size: number, bold: boolean) => `${bold ? 700 : 400} ${size * scale}px ${family}`;
    // The site fonts load on demand. Wait for the letters of this invoice.
    const sample = JSON.stringify(invoice).slice(0, 3000);
    await Promise.all([
        document.fonts.load(font(12, false), sample).catch(() => []),
        document.fonts.load(font(12, true), sample).catch(() => []),
    ]);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(PAGE.width * scale);
    canvas.height = Math.round(PAGE.height * scale);
    const context = canvas.getContext("2d");
    if (!context) throw noCanvas();
    const measure = (text: string, size: number, bold: boolean) => {
        context.font = font(size, bold);
        context.direction = isRtl(text) ? "rtl" : "ltr";
        return context.measureText(text).width / scale;
    };
    // The totals are worked out here too, so an invalid invoice stops before any drawing.
    const pages = layoutInvoice(invoice, computeTotals(invoice), measure);
    const mirrored = PRESETS[invoice.jurisdiction].language === "fa";
    const output: Uint8Array[] = [];
    for (const page of pages) {
        draw(context, canvas, page, mirrored, font);
        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/png"),
        );
        if (!blob)
            throw new ToolFailure("unsupported", {
                fa: "ساخت تصویر برگه نشد.",
                en: "The page image could not be made.",
            });
        output.push(new Uint8Array(await blob.arrayBuffer()));
    }
    canvas.width = 0;
    canvas.height = 0;
    return output;
}

function draw(
    context: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    ops: Op[],
    mirrored: boolean,
    font: (size: number, bold: boolean) => string,
): void {
    const scale = PIXELS_PER_POINT;
    const flip = (x: number) => (mirrored ? PAGE.width - x : x);
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.textBaseline = "alphabetic";
    for (const op of ops) {
        if (op.kind === "rect") {
            const x = mirrored ? PAGE.width - op.x - op.width : op.x;
            context.fillStyle = op.fill;
            context.fillRect(x * scale, op.y * scale, op.width * scale, op.height * scale);
        } else if (op.kind === "line") {
            context.strokeStyle = op.color;
            context.lineWidth = op.width * scale;
            context.beginPath();
            context.moveTo(flip(op.x1) * scale, op.y1 * scale);
            context.lineTo(flip(op.x2) * scale, op.y2 * scale);
            context.stroke();
        } else {
            context.font = font(op.size, op.bold);
            context.fillStyle = op.color;
            context.direction = isRtl(op.text) ? "rtl" : "ltr";
            context.textAlign =
                op.align === "center"
                    ? "center"
                    : (op.align === "start") !== mirrored
                      ? "left"
                      : "right";
            context.fillText(op.text, flip(op.x) * scale, op.y * scale);
        }
    }
}

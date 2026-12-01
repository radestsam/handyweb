import { ToolFailure } from "@handyweb/core/runtime";
import { pdfLib } from "./pdflib";

/**
 * Pages that are drawn on a canvas and saved as an A4 PDF. The invoice
 * generator and the resume builder use it. The browser shapes the text with
 * the site font, so Persian letters join correctly. The cost is that the text
 * in the PDF is an image.
 */

/** Canvas pixels for each PDF point. */
export const PIXELS_PER_POINT = 2.5;

export const PAGE = { width: 595.28, height: 841.89, margin: 40 };

/** A drawing step. Positions are in PDF points from the top-left corner, as for a left-to-right page. A right-to-left page is mirrored when it is drawn. */
export type Op =
    | {
          kind: "text";
          x: number;
          y: number;
          text: string;
          size: number;
          bold: boolean;
          align: "start" | "end" | "center";
          color: string;
      }
    | { kind: "line"; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
    | { kind: "rect"; x: number; y: number; width: number; height: number; fill: string };

/** True when the first letter with a direction is right-to-left (Persian, Arabic, Hebrew). */
export function isRtl(text: string): boolean {
    const match = /[\p{Script=Arabic}\p{Script=Hebrew}]|[A-Za-z\p{Script=Latin}]/u.exec(text);
    return match !== null && /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(match[0]);
}

export type Measure = (text: string, size: number, bold: boolean) => number;

/** Breaks text into lines that fit `maxWidth`. A word wider than a line is cut by characters. */
export function wrap(
    text: string,
    maxWidth: number,
    size: number,
    bold: boolean,
    measure: Measure,
): string[] {
    const out: string[] = [];
    for (const paragraph of text.split(/\r?\n/)) {
        let current = "";
        for (const word of paragraph.split(/ +/).filter((part) => part !== "")) {
            const next = current === "" ? word : `${current} ${word}`;
            if (measure(next, size, bold) <= maxWidth) {
                current = next;
                continue;
            }
            if (current !== "") out.push(current);
            current = "";
            let piece = "";
            for (const char of word) {
                if (measure(piece + char, size, bold) > maxWidth && piece !== "") {
                    out.push(piece);
                    piece = "";
                }
                piece += char;
            }
            current = piece;
        }
        out.push(current);
    }
    return out;
}

/** Writes the digits of a text as Persian digits. */
export function toPersianDigits(text: string): string {
    return text.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] as string);
}

/** Puts one PNG on each A4 page of a PDF. The PDF has no metadata. */
export async function pagesToPdf(pngs: Uint8Array[]): Promise<Uint8Array> {
    const { PDFDocument } = await pdfLib();
    const pdf = await PDFDocument.create({ updateMetadata: false });
    for (const png of pngs) {
        const image = await pdf.embedPng(png);
        const page = pdf.addPage([PAGE.width, PAGE.height]);
        page.drawImage(image, { x: 0, y: 0, width: PAGE.width, height: PAGE.height });
    }
    return pdf.save();
}

const noCanvas = () =>
    new ToolFailure("unsupported", {
        fa: "مرورگر Canvas ندارد.",
        en: "The browser has no canvas.",
    });

/**
 * Draws pages on a canvas and returns one PNG for each page. `build` gets a
 * function that measures text in PDF points and returns the drawing steps of
 * each page. `sample` is the text of the document: the site fonts load on
 * demand, so the browser waits for its letters. A mirrored page (Persian) has
 * its start side on the right.
 */
export async function renderDocument(
    sample: string,
    mirrored: boolean,
    build: (measure: Measure) => Op[][],
): Promise<Uint8Array[]> {
    const scale = PIXELS_PER_POINT;
    const family = getComputedStyle(document.body).fontFamily || "sans-serif";
    const font = (size: number, bold: boolean) => `${bold ? 700 : 400} ${size * scale}px ${family}`;
    await Promise.all([
        document.fonts.load(font(12, false), sample.slice(0, 3000)).catch(() => []),
        document.fonts.load(font(12, true), sample.slice(0, 3000)).catch(() => []),
    ]);
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(PAGE.width * scale);
    canvas.height = Math.round(PAGE.height * scale);
    const context = canvas.getContext("2d");
    if (!context) throw noCanvas();
    const measure: Measure = (text, size, bold) => {
        context.font = font(size, bold);
        context.direction = isRtl(text) ? "rtl" : "ltr";
        return context.measureText(text).width / scale;
    };
    const pages = build(measure);
    const output: Uint8Array[] = [];
    for (const ops of pages) {
        draw(context, canvas, ops, mirrored, font);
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

import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { openPdf, pdfLib } from "../shared/pdflib";

/** The largest PDF file, in bytes. */
export const MAX_FILE_BYTES = 100_000_000;
/** The most marks in one file. */
export const MAX_ANNOTATIONS = 500;
/** The most points in one pen stroke. */
export const MAX_STROKE_POINTS = 2_000;
/** The longest note, in characters. */
export const MAX_NOTE = 200;
/** The text size of a note, in PDF points. */
export const NOTE_SIZE = 12;

export const COLORS = {
    yellow: "#facc15",
    red: "#dc2626",
    green: "#16a34a",
    blue: "#2563eb",
} as const;
export type ColorName = keyof typeof COLORS;

/**
 * Every position is in points on the page as people see it: the origin is the
 * top-left corner, and y grows downward. The page rotation is already applied.
 */
export type Annotation = { page: number; color: ColorName } & (
    | { type: "highlight"; x: number; y: number; width: number; height: number }
    | { type: "underline"; x: number; y: number; width: number; height: number }
    | { type: "pen"; points: [number, number][] }
    | { type: "note"; x: number; y: number; text: string }
);

/** A made picture of a note, as a PNG, with its size in PDF points. */
export interface NoteImage {
    png: Uint8Array;
    width: number;
    height: number;
}

/** Makes a picture of the text. The browser shapes the text, so Persian is right. */
export type RenderNote = (text: string, size: number, color: string) => Promise<NoteImage>;

/**
 * Maps a point from the page as people see it (origin at the lower-left corner,
 * y up) to the page space of the file. `rotation` is the /Rotate value.
 */
export function toFile(
    u: number,
    v: number,
    pageWidth: number,
    pageHeight: number,
    rotation: number,
): [number, number] {
    switch (((rotation % 360) + 360) % 360) {
        case 90:
            return [pageWidth - v, u];
        case 180:
            return [pageWidth - u, pageHeight - v];
        case 270:
            return [v, pageHeight - u];
        default:
            return [u, v];
    }
}

/** Checks the marks. Throws a ToolFailure. */
export function checkAnnotations(annotations: Annotation[], pages: number): void {
    if (annotations.length > MAX_ANNOTATIONS)
        throw new ToolFailure("too-large", {
            fa: `بیش از ${MAX_ANNOTATIONS} نشانه نمی‌شود گذاشت.`,
            en: `A file can have at most ${MAX_ANNOTATIONS} marks.`,
        });
    for (const mark of annotations) {
        if (!Number.isInteger(mark.page) || mark.page < 1 || mark.page > pages)
            throw new ToolFailure("invalid-input", {
                fa: "نشانه‌ای به برگه‌ای بیرون از فایل اشاره می‌کند.",
                en: "A mark points to a page that is not in the file.",
            });
    }
}

/**
 * Draws the marks on the pages. The marks become page content: a viewer cannot
 * edit or remove them as comments. A note is a picture made by `render`, so
 * Persian letters join correctly.
 */
export async function addAnnotations(
    bytes: Uint8Array,
    annotations: Annotation[],
    render: RenderNote,
): Promise<Uint8Array> {
    const lib = await pdfLib();
    const document = await openPdf(bytes);
    const pages = document.getPages();
    checkAnnotations(annotations, pages.length);
    const rgb = (name: ColorName) => {
        const hex = COLORS[name];
        return lib.rgb(
            parseInt(hex.slice(1, 3), 16) / 255,
            parseInt(hex.slice(3, 5), 16) / 255,
            parseInt(hex.slice(5, 7), 16) / 255,
        );
    };
    for (const mark of annotations) {
        const page = pages[mark.page - 1];
        if (!page) continue;
        const rotation = page.getRotation().angle;
        const { width, height } = page.getSize();
        const quarter = rotation % 180 === 90;
        const shownHeight = quarter ? width : height;
        const map = (x: number, y: number) => toFile(x, shownHeight - y, width, height, rotation);
        const color = rgb(mark.color);
        if (mark.type === "highlight") {
            const [x, y] = map(mark.x, mark.y + mark.height);
            page.drawRectangle({
                x,
                y,
                width: mark.width,
                height: mark.height,
                rotate: lib.degrees(rotation),
                color,
                opacity: 0.35,
            });
        } else if (mark.type === "underline") {
            const start = map(mark.x, mark.y + mark.height);
            const end = map(mark.x + mark.width, mark.y + mark.height);
            page.drawLine({
                start: { x: start[0], y: start[1] },
                end: { x: end[0], y: end[1] },
                thickness: 1.2,
                color,
            });
        } else if (mark.type === "pen") {
            const points = mark.points.slice(0, MAX_STROKE_POINTS);
            const single = points.length === 1 ? points : [];
            for (const [px, py] of single) {
                const [x, y] = map(px, py);
                page.drawCircle({ x, y, size: 0.9, color });
            }
            for (let i = 1; i < points.length; i++) {
                const a = map(...(points[i - 1] as [number, number]));
                const b = map(...(points[i] as [number, number]));
                page.drawLine({
                    start: { x: a[0], y: a[1] },
                    end: { x: b[0], y: b[1] },
                    thickness: 1.8,
                    color,
                    lineCap: lib.LineCapStyle.Round,
                });
            }
        } else {
            const text = mark.text.trim().slice(0, MAX_NOTE);
            if (text === "") continue;
            const image = await render(text, NOTE_SIZE, COLORS[mark.color]);
            const embedded = await document.embedPng(image.png);
            const [x, y] = map(mark.x, mark.y + image.height);
            page.drawImage(embedded, {
                x,
                y,
                width: image.width,
                height: image.height,
                rotate: lib.degrees(rotation),
            });
        }
    }
    return document.save();
}

/** The name of the output file. */
export function annotatedName(source: string): string {
    const base = source.replace(/\.pdf$/i, "") || "document";
    return safeFileName(`${base}-annotated.pdf`);
}

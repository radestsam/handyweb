import type { PDFDict, PDFObject, PDFPage, PDFStream } from "@cantoo/pdf-lib";
import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { openPdf, pdfLib } from "../shared/pdflib";

/** The largest PDF file, in bytes. */
export const MAX_FILE_BYTES = 100_000_000;

/** The annotation flag bits that hide an annotation (Hidden and NoView). */
const HIDDEN = 0b10 | 0b100000;
/** Annotation types that stay as they are: links and pop-up windows have no picture. */
const KEEP = new Set(["Link", "Popup"]);

type Lib = Awaited<ReturnType<typeof pdfLib>>;

export interface FlattenInfo {
    pages: number;
    /** The form fields that the file has. */
    fields: number;
    /** The annotations that have a picture (highlights, stamps, drawings, comments). */
    annotations: number;
}

export interface FlattenOptions {
    forms: boolean;
    annotations: boolean;
}

export interface FlattenResult {
    bytes: Uint8Array;
    /** The form fields that were drawn into the pages. */
    fields: number;
    /** The annotations that were drawn into the pages. */
    annotations: number;
}

const resolve = (lib: Lib, dict: PDFDict, key: string): PDFObject | undefined =>
    dict.context.lookup(dict.get(lib.PDFName.of(key)));

/** The annotation dictionaries of a page that the tool can flatten. */
function annotationsOf(lib: Lib, page: PDFPage): { dict: PDFDict; ref: PDFObject }[] {
    const list = page.node.Annots();
    if (!list) return [];
    const found: { dict: PDFDict; ref: PDFObject }[] = [];
    for (let index = 0; index < list.size(); index++) {
        const ref = list.get(index);
        const dict = list.lookup(index);
        if (!(dict instanceof lib.PDFDict)) continue;
        const subtype = resolve(lib, dict, "Subtype");
        const name = subtype instanceof lib.PDFName ? subtype.decodeText() : "";
        if (name === "Widget" || KEEP.has(name)) continue;
        found.push({ dict, ref });
    }
    return found;
}

/** The normal appearance stream of an annotation, or null when it has none. */
function appearanceOf(lib: Lib, annotation: PDFDict): PDFStream | null {
    const ap = resolve(lib, annotation, "AP");
    if (!(ap instanceof lib.PDFDict)) return null;
    let normal = ap.context.lookup(ap.get(lib.PDFName.of("N")));
    // A set of states (a check box, for example): the /AS entry names the state.
    if (normal instanceof lib.PDFDict && !(normal instanceof lib.PDFStream)) {
        const state = annotation.get(lib.PDFName.of("AS"));
        normal =
            state instanceof lib.PDFName ? normal.context.lookup(normal.get(state)) : undefined;
    }
    return normal instanceof lib.PDFStream ? normal : null;
}

function numbers(lib: Lib, value: PDFObject | undefined, count: number): number[] | null {
    if (!(value instanceof lib.PDFArray) || value.size() < count) return null;
    const result: number[] = [];
    for (let index = 0; index < count; index++) {
        const item = value.lookup(index);
        if (!(item instanceof lib.PDFNumber)) return null;
        result.push(item.asNumber());
    }
    return result;
}

/**
 * The matrix that places an appearance stream in the annotation rectangle, as
 * the PDF specification describes (the transformed box of the stream is
 * scaled and moved onto the rectangle).
 */
export function fitMatrix(
    box: [number, number, number, number],
    matrix: [number, number, number, number, number, number],
    rect: [number, number, number, number],
): [number, number, number, number, number, number] | null {
    const [a, b, c, d, e, f] = matrix;
    const corners: [number, number][] = [
        [box[0], box[1]],
        [box[2], box[1]],
        [box[0], box[3]],
        [box[2], box[3]],
    ];
    const xs = corners.map(([x, y]) => a * x + c * y + e);
    const ys = corners.map(([x, y]) => b * x + d * y + f);
    const left = Math.min(...xs);
    const bottom = Math.min(...ys);
    const width = Math.max(...xs) - left;
    const height = Math.max(...ys) - bottom;
    const rectLeft = Math.min(rect[0], rect[2]);
    const rectBottom = Math.min(rect[1], rect[3]);
    const rectWidth = Math.abs(rect[2] - rect[0]);
    const rectHeight = Math.abs(rect[3] - rect[1]);
    if (width <= 0 || height <= 0 || rectWidth <= 0 || rectHeight <= 0) return null;
    const sx = rectWidth / width;
    const sy = rectHeight / height;
    return [sx, 0, 0, sy, rectLeft - left * sx, rectBottom - bottom * sy];
}

/** Counts the form fields and the annotations that the tool can flatten. */
export async function readFlattenInfo(bytes: Uint8Array): Promise<FlattenInfo> {
    const lib = await pdfLib();
    const document = await openPdf(bytes);
    let fields = 0;
    try {
        fields = document.getForm().getFields().length;
    } catch {
        fields = 0;
    }
    let annotations = 0;
    for (const page of document.getPages())
        for (const { dict } of annotationsOf(lib, page)) if (appearanceOf(lib, dict)) annotations++;
    return { pages: document.getPageCount(), fields, annotations };
}

/**
 * Draws the form fields and the annotations into the page content and removes
 * the interactive parts. After this, nobody can edit the fields, and a viewer
 * cannot remove the annotations as comments.
 */
export async function flattenPdf(
    bytes: Uint8Array,
    options: FlattenOptions,
): Promise<FlattenResult> {
    const lib = await pdfLib();
    const document = await openPdf(bytes);
    let fields = 0;
    if (options.forms) {
        try {
            const form = document.getForm();
            fields = form.getFields().length;
            form.flatten();
        } catch {
            throw new ToolFailure("unsupported", {
                fa: "فیلدهای این PDF را نمی‌توان یکپارچه کرد.",
                en: "The form fields of this PDF cannot be flattened.",
            });
        }
    }
    let drawn = 0;
    if (options.annotations) {
        for (const page of document.getPages()) {
            const list = page.node.Annots();
            for (const { dict, ref } of annotationsOf(lib, page)) {
                const flag = resolve(lib, dict, "F");
                const flags = flag instanceof lib.PDFNumber ? flag.asNumber() : 0;
                const stream = (flags & HIDDEN) === 0 ? appearanceOf(lib, dict) : null;
                const rect = numbers(lib, resolve(lib, dict, "Rect"), 4);
                if (stream && rect) {
                    const box = numbers(
                        lib,
                        stream.dict.context.lookup(stream.dict.get(lib.PDFName.of("BBox"))),
                        4,
                    );
                    const matrix = numbers(
                        lib,
                        stream.dict.context.lookup(stream.dict.get(lib.PDFName.of("Matrix"))),
                        6,
                    ) ?? [1, 0, 0, 1, 0, 0];
                    const fit =
                        box &&
                        fitMatrix(
                            box as [number, number, number, number],
                            matrix as [number, number, number, number, number, number],
                            rect as [number, number, number, number],
                        );
                    if (fit) {
                        const reference =
                            document.context.getObjectRef(stream) ??
                            document.context.register(stream);
                        const name = page.node.newXObject("Flat", reference);
                        page.pushOperators(
                            lib.pushGraphicsState(),
                            lib.concatTransformationMatrix(...fit),
                            lib.drawObject(name),
                            lib.popGraphicsState(),
                        );
                        drawn++;
                    }
                }
                // Remove the annotation, whether it was drawn or not.
                if (list) {
                    for (let index = 0; index < list.size(); index++)
                        if (list.get(index) === ref) {
                            list.remove(index);
                            break;
                        }
                }
            }
        }
    }
    return { bytes: await document.save(), fields, annotations: drawn };
}

/** The name of the output file. */
export function flattenedName(source: string): string {
    const base = source.replace(/\.pdf$/i, "") || "document";
    return safeFileName(`${base}-flattened.pdf`);
}

import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import {
    addAnnotations,
    annotatedName,
    checkAnnotations,
    MAX_ANNOTATIONS,
    toFile,
    type Annotation,
    type RenderNote,
} from "./logic";

/** A PNG of 4 x 2 pixels. */
const PNG = Uint8Array.from(
    atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAH0lEQVR4nA3IsQEAAAiDMGof93NlyBJgLxpVEEOj6gG+gAwJKx3JVgAAAABJRU5ErkJggg==",
    ),
    (char) => char.charCodeAt(0),
);

const render: RenderNote = async (_text, size) => ({ png: PNG, width: size * 4, height: size });

async function makePdf(pages: number, rotations: number[] = []): Promise<Uint8Array> {
    const document = await PDFDocument.create();
    for (let i = 0; i < pages; i++) {
        const page = document.addPage([300, 500]);
        const rotation = rotations[i];
        if (rotation) page.setRotation({ type: "degrees" as never, angle: rotation });
    }
    return document.save();
}

const highlight: Annotation = {
    page: 1,
    color: "yellow",
    type: "highlight",
    x: 10,
    y: 20,
    width: 100,
    height: 14,
};

describe("pdf annotate", () => {
    it("maps a point to the file space for every page turn", () => {
        expect(toFile(10, 20, 300, 500, 0)).toEqual([10, 20]);
        expect(toFile(10, 20, 300, 500, 90)).toEqual([280, 10]);
        expect(toFile(10, 20, 300, 500, 180)).toEqual([290, 480]);
        expect(toFile(10, 20, 300, 500, 270)).toEqual([20, 490]);
        expect(toFile(10, 20, 300, 500, -90)).toEqual([20, 490]);
    });

    it("draws every kind of mark and keeps the page count", async () => {
        const source = await makePdf(2);
        const marks: Annotation[] = [
            highlight,
            { page: 1, color: "red", type: "underline", x: 10, y: 40, width: 100, height: 14 },
            {
                page: 2,
                color: "blue",
                type: "pen",
                points: [
                    [10, 10],
                    [30, 40],
                    [60, 20],
                ],
            },
            { page: 2, color: "green", type: "note", x: 50, y: 100, text: "سلام" },
        ];
        const output = await addAnnotations(source, marks, render);
        expect((await PDFDocument.load(output)).getPageCount()).toBe(2);
        expect(output.length).toBeGreaterThan(source.length);
        expect(new TextDecoder("latin1").decode(output)).toContain("/ca 0.35");
    });

    it("draws a single point of a pen stroke and skips an empty note", async () => {
        const source = await makePdf(1);
        let calls = 0;
        const counting: RenderNote = async (text, size, color) => {
            calls++;
            return render(text, size, color);
        };
        const output = await addAnnotations(
            source,
            [
                { page: 1, color: "red", type: "pen", points: [[5, 5]] },
                { page: 1, color: "red", type: "note", x: 5, y: 5, text: "   " },
            ],
            counting,
        );
        expect(calls).toBe(0);
        expect(output.length).toBeGreaterThan(source.length);
    });

    it("marks turned pages", async () => {
        const output = await addAnnotations(
            await makePdf(4, [0, 90, 180, 270]),
            [1, 2, 3, 4].map((page) => ({ ...highlight, page })),
            render,
        );
        expect((await PDFDocument.load(output)).getPageCount()).toBe(4);
    });

    it("rejects a mark on a page that is not in the file", () => {
        expect(() => checkAnnotations([{ ...highlight, page: 0 }], 2)).toThrow();
        expect(() => checkAnnotations([{ ...highlight, page: 3 }], 2)).toThrow();
        expect(() => checkAnnotations([{ ...highlight, page: 1.5 }], 2)).toThrow();
        expect(() => checkAnnotations([highlight], 2)).not.toThrow();
    });

    it("rejects too many marks", () => {
        const marks = Array.from({ length: MAX_ANNOTATIONS + 1 }, () => highlight);
        expect(() => checkAnnotations(marks, 1)).toThrow();
    });

    it("refuses a file that is not a PDF", async () => {
        await expect(addAnnotations(new Uint8Array([1, 2, 3]), [], render)).rejects.toThrow();
    });

    it("names the output file", () => {
        expect(annotatedName("notes.PDF")).toBe("notes-annotated.pdf");
        expect(annotatedName("")).toBe("document-annotated.pdf");
    });
});

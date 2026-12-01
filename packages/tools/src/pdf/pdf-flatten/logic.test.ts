import { PDFDict, PDFDocument, PDFName, PDFNumber } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { fitMatrix, flattenedName, flattenPdf, readFlattenInfo } from "./logic";

/** A one-page PDF with a text field, and a highlight annotation with a picture. */
async function makePdf(): Promise<Uint8Array> {
    const document = await PDFDocument.create();
    const page = document.addPage([300, 200]);
    const field = document.getForm().createTextField("name");
    field.setText("Jane");
    field.addToPage(page, { x: 20, y: 150, width: 120, height: 24 });
    const appearance = document.context.stream("0 1 0 rg 0 0 100 20 re f", {
        Type: "XObject",
        Subtype: "Form",
        BBox: [0, 0, 100, 20],
    });
    const annotation = document.context.obj({
        Type: "Annot",
        Subtype: "Highlight",
        Rect: [20, 100, 120, 120],
        F: 4,
        AP: { N: document.context.register(appearance) },
    });
    page.node.addAnnot(document.context.register(annotation));
    const link = document.context.obj({
        Type: "Annot",
        Subtype: "Link",
        Rect: [0, 0, 10, 10],
        Border: [0, 0, 0],
    });
    page.node.addAnnot(document.context.register(link));
    return document.save();
}

async function annotationCount(bytes: Uint8Array): Promise<number> {
    const document = await PDFDocument.load(bytes);
    return document.getPage(0).node.Annots()?.size() ?? 0;
}

describe("pdf flatten", () => {
    it("fits an appearance box onto a rectangle", () => {
        expect(fitMatrix([0, 0, 100, 20], [1, 0, 0, 1, 0, 0], [20, 100, 120, 120])).toEqual([
            1, 0, 0, 1, 20, 100,
        ]);
        expect(fitMatrix([0, 0, 100, 20], [1, 0, 0, 1, 0, 0], [0, 0, 200, 40])).toEqual([
            2, 0, 0, 2, 0, 0,
        ]);
        // A box that does not start at the origin.
        expect(fitMatrix([10, 10, 110, 30], [1, 0, 0, 1, 0, 0], [0, 0, 100, 20])).toEqual([
            1, 0, 0, 1, -10, -10,
        ]);
        // A matrix that turns the box by 90 degrees.
        expect(fitMatrix([0, 0, 100, 20], [0, 1, -1, 0, 0, 0], [0, 0, 20, 100])).toEqual([
            1, 0, 0, 1, 20, 0,
        ]);
        expect(fitMatrix([0, 0, 0, 20], [1, 0, 0, 1, 0, 0], [0, 0, 10, 10])).toBeNull();
        expect(fitMatrix([0, 0, 10, 10], [1, 0, 0, 1, 0, 0], [5, 5, 5, 20])).toBeNull();
    });

    it("counts the fields and the annotations with a picture", async () => {
        expect(await readFlattenInfo(await makePdf())).toEqual({
            pages: 1,
            fields: 1,
            annotations: 1,
        });
    });

    it("flattens the form and keeps the annotation when only forms are chosen", async () => {
        const result = await flattenPdf(await makePdf(), { forms: true, annotations: false });
        expect(result.fields).toBe(1);
        expect(result.annotations).toBe(0);
        const info = await readFlattenInfo(result.bytes);
        expect(info.fields).toBe(0);
        expect(info.annotations).toBe(1);
    });

    it("draws the annotation and removes it, but keeps the link", async () => {
        const source = await makePdf();
        expect(await annotationCount(source)).toBe(3);
        const result = await flattenPdf(source, { forms: false, annotations: true });
        expect(result.annotations).toBe(1);
        // The widget and the link stay. The highlight is gone.
        expect(await annotationCount(result.bytes)).toBe(2);
        const info = await readFlattenInfo(result.bytes);
        expect(info.annotations).toBe(0);
        expect(info.fields).toBe(1);
    });

    it("puts the annotation picture into the page resources", async () => {
        const result = await flattenPdf(await makePdf(), { forms: false, annotations: true });
        const page = (await PDFDocument.load(result.bytes)).getPage(0);
        const xobjects = page.node.Resources()?.lookup(PDFName.of("XObject"), PDFDict);
        const names = xobjects?.keys().map((key) => key.decodeText()) ?? [];
        expect(names.some((name) => name.startsWith("Flat"))).toBe(true);
    });

    it("flattens both and leaves no widget", async () => {
        const result = await flattenPdf(await makePdf(), { forms: true, annotations: true });
        expect(result).toMatchObject({ fields: 1, annotations: 1 });
        // Only the link stays.
        expect(await annotationCount(result.bytes)).toBe(1);
    });

    it("removes a hidden annotation without drawing it", async () => {
        const document = await PDFDocument.load(await makePdf());
        const page = document.getPage(0);
        const list = page.node.Annots();
        for (let index = 0; index < (list?.size() ?? 0); index++) {
            const dict = document.context.lookup(list?.get(index));
            if (dict && "set" in dict && dict.toString().includes("Highlight"))
                (dict as unknown as { set: (key: PDFName, value: PDFNumber) => void }).set(
                    PDFName.of("F"),
                    PDFNumber.of(2),
                );
        }
        const result = await flattenPdf(await document.save(), { forms: false, annotations: true });
        expect(result.annotations).toBe(0);
        expect(await annotationCount(result.bytes)).toBe(2);
    });

    it("handles a PDF with nothing to flatten", async () => {
        const document = await PDFDocument.create();
        document.addPage();
        const result = await flattenPdf(await document.save(), { forms: true, annotations: true });
        expect(result).toMatchObject({ fields: 0, annotations: 0 });
    });

    it("refuses a file that is not a PDF", async () => {
        await expect(
            flattenPdf(new Uint8Array([1, 2, 3]), { forms: true, annotations: true }),
        ).rejects.toThrow();
    });

    it("names the output file", () => {
        expect(flattenedName("form.PDF")).toBe("form-flattened.pdf");
        expect(flattenedName("")).toBe("document-flattened.pdf");
    });
});

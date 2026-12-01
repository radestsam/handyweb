import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { checkMargins, cropPdf, croppedName, targetPages } from "./logic";

async function makePdf(pages: number, rotations: number[] = []): Promise<Uint8Array> {
    const document = await PDFDocument.create();
    for (let i = 0; i < pages; i++) {
        const page = document.addPage([300, 500]);
        const rotation = rotations[i];
        if (rotation) page.setRotation({ type: "degrees" as never, angle: rotation });
    }
    return document.save();
}

const none = { top: 0, right: 0, bottom: 0, left: 0 };

describe("pdf crop", () => {
    it("chooses the pages", () => {
        expect(targetPages("current", 2, 4)).toEqual([2]);
        expect(targetPages("all", 2, 3)).toEqual([1, 2, 3]);
    });

    it("sets the crop box of an upright page", async () => {
        const output = await cropPdf(await makePdf(2), { ...none, left: 0.1, top: 0.2 }, [1]);
        const document = await PDFDocument.load(output);
        expect(document.getPage(0).getCropBox()).toEqual({ x: 30, y: 0, width: 270, height: 400 });
        // The other page keeps its full size.
        expect(document.getPage(1).getCropBox()).toEqual({ x: 0, y: 0, width: 300, height: 500 });
    });

    it("follows a turned page", async () => {
        const document = await PDFDocument.load(
            await cropPdf(await makePdf(3, [90, 180, 270]), { ...none, left: 0.1 }, [1, 2, 3]),
        );
        // A page turned by 90 degrees shows 500 x 300. Its left side is the file's bottom.
        expect(document.getPage(0).getCropBox()).toEqual({ x: 0, y: 50, width: 300, height: 450 });
        // At 180 degrees the shown left side is the file's right side.
        expect(document.getPage(1).getCropBox()).toEqual({ x: 0, y: 0, width: 270, height: 500 });
        // At 270 degrees the shown left side is the file's top.
        expect(document.getPage(2).getCropBox()).toEqual({ x: 0, y: 0, width: 300, height: 450 });
    });

    it("crops a page that was cropped before", async () => {
        const once = await cropPdf(await makePdf(1), { ...none, left: 0.1 }, [1]);
        const twice = await PDFDocument.load(await cropPdf(once, { ...none, left: 0.1 }, [1]));
        expect(twice.getPage(0).getCropBox()).toEqual({ x: 57, y: 0, width: 243, height: 500 });
    });

    it("rejects bad margins", () => {
        expect(() => checkMargins(none)).toThrow();
        expect(() => checkMargins({ ...none, left: -0.1 })).toThrow();
        expect(() => checkMargins({ ...none, left: Number.NaN })).toThrow();
        expect(() => checkMargins({ ...none, left: 0.5, right: 0.5 })).toThrow();
        expect(() => checkMargins({ ...none, top: 0.5, bottom: 0.46 })).toThrow();
        expect(() => checkMargins({ ...none, left: 0.1 })).not.toThrow();
    });

    it("rejects a page that is not in the file", async () => {
        const source = await makePdf(2);
        await expect(cropPdf(source, { ...none, left: 0.1 }, [])).rejects.toThrow();
        await expect(cropPdf(source, { ...none, left: 0.1 }, [3])).rejects.toThrow();
    });

    it("refuses a file that is not a PDF", async () => {
        await expect(
            cropPdf(new Uint8Array([1, 2, 3]), { ...none, left: 0.1 }, [1]),
        ).rejects.toThrow();
    });

    it("names the output file", () => {
        expect(croppedName("scan.PDF")).toBe("scan-cropped.pdf");
        expect(croppedName("")).toBe("document-cropped.pdf");
    });
});

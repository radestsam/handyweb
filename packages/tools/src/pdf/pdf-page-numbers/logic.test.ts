import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import {
    addPageNumbers,
    checkOptions,
    isPlainText,
    labelText,
    MARGIN,
    numberedName,
    placeLabel,
    toPersianDigits,
    type NumberingOptions,
    type RenderLabel,
} from "./logic";

/** A PNG of 4 x 2 pixels. */
const PNG = Uint8Array.from(
    atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAH0lEQVR4nA3IsQEAAAiDMGof93NlyBJgLxpVEEOj6gG+gAwJKx3JVgAAAABJRU5ErkJggg==",
    ),
    (char) => char.charCodeAt(0),
);

const BASE: NumberingOptions = {
    vertical: "bottom",
    horizontal: "center",
    format: "number",
    digits: "latin",
    startNumber: 1,
    firstPage: 1,
    size: 11,
    words: { page: "Page", of: "of" },
};

async function makePdf(pages: number, rotations: number[] = []): Promise<Uint8Array> {
    const document = await PDFDocument.create();
    for (let i = 0; i < pages; i++) {
        const page = document.addPage([300, 500]);
        const rotation = rotations[i];
        if (rotation) page.setRotation({ type: "degrees" as never, angle: rotation });
    }
    return document.save();
}

const render: RenderLabel = async (_text, size) => ({ png: PNG, width: size * 2, height: size });

describe("pdf page numbers", () => {
    it("writes the label formats", () => {
        expect(labelText(BASE, 2, 10)).toBe("3");
        expect(labelText({ ...BASE, format: "dashed" }, 2, 10)).toBe("- 3 -");
        expect(labelText({ ...BASE, format: "of-total" }, 2, 10)).toBe("3 / 10");
        expect(labelText({ ...BASE, format: "words" }, 2, 10)).toBe("Page 3 of 10");
    });

    it("turns the digits into Persian digits", () => {
        expect(toPersianDigits("Page 1234567890")).toBe("Page ۱۲۳۴۵۶۷۸۹۰");
        expect(labelText({ ...BASE, digits: "persian", format: "of-total" }, 0, 12)).toBe("۱ / ۱۲");
    });

    it("skips the pages before the first page and counts from the start number", () => {
        const options = { ...BASE, firstPage: 3, startNumber: 5, format: "of-total" as const };
        expect(labelText(options, 0, 10)).toBeNull();
        expect(labelText(options, 1, 10)).toBeNull();
        expect(labelText(options, 2, 10)).toBe("5 / 12");
        expect(labelText(options, 9, 10)).toBe("12 / 12");
    });

    it("knows which labels the standard font can draw", () => {
        expect(isPlainText("Page 3 of 10")).toBe(true);
        expect(isPlainText("۳")).toBe(false);
        expect(isPlainText("صفحه 3")).toBe(false);
    });

    it("rejects bad options", () => {
        expect(() => checkOptions({ ...BASE, firstPage: 0 }, 5)).toThrow();
        expect(() => checkOptions({ ...BASE, firstPage: 6 }, 5)).toThrow();
        expect(() => checkOptions({ ...BASE, firstPage: Number.NaN }, 5)).toThrow();
        expect(() => checkOptions({ ...BASE, startNumber: -1 }, 5)).toThrow();
        expect(() => checkOptions({ ...BASE, startNumber: 1.5 }, 5)).toThrow();
        expect(() => checkOptions({ ...BASE, startNumber: 99_999 }, 5)).toThrow();
        expect(() => checkOptions(BASE, 5)).not.toThrow();
    });

    it("places the label at the bottom center of an upright page", () => {
        const place = placeLabel(300, 500, 0, 20, 11, "bottom", "center");
        expect(place).toEqual({ x: 140, y: MARGIN, rotate: 0 });
        const corner = placeLabel(300, 500, 0, 20, 11, "top", "right");
        expect(corner).toEqual({ x: 300 - MARGIN - 20, y: 500 - MARGIN - 11, rotate: 0 });
        const left = placeLabel(300, 500, 0, 20, 11, "bottom", "left");
        expect(left.x).toBe(MARGIN);
    });

    it("maps the label of a turned page back to the file space", () => {
        // A page of 300 x 500 turned by 90 degrees shows 500 x 300.
        const place = placeLabel(300, 500, 90, 20, 10, "bottom", "left");
        // Shown lower-left corner (28, 28) maps to x = 300 - 28, y = 28.
        expect(place).toEqual({ x: 300 - MARGIN, y: MARGIN, rotate: 90 });
        const half = placeLabel(300, 500, 180, 20, 10, "bottom", "left");
        expect(half).toEqual({ x: 300 - MARGIN, y: 500 - MARGIN, rotate: 180 });
        const third = placeLabel(300, 500, 270, 20, 10, "bottom", "left");
        expect(third).toEqual({ x: MARGIN, y: 500 - MARGIN, rotate: 270 });
    });

    it("numbers a PDF with real text and keeps the page count", async () => {
        const source = await makePdf(3);
        const output = await addPageNumbers(source, BASE, render);
        const document = await PDFDocument.load(output);
        expect(document.getPageCount()).toBe(3);
        expect(output.length).toBeGreaterThan(source.length);
    });

    it("uses the picture renderer only for labels the font cannot draw", async () => {
        let calls = 0;
        const counting: RenderLabel = async (text, size) => {
            calls++;
            return render(text, size);
        };
        await addPageNumbers(await makePdf(3), BASE, counting);
        expect(calls).toBe(0);
        await addPageNumbers(await makePdf(3), { ...BASE, digits: "persian" }, counting);
        expect(calls).toBe(3);
        calls = 0;
        await addPageNumbers(
            await makePdf(3),
            { ...BASE, digits: "persian", firstPage: 2 },
            counting,
        );
        expect(calls).toBe(2);
    });

    it("numbers turned pages and reports progress", async () => {
        const seen: number[] = [];
        const output = await addPageNumbers(
            await makePdf(4, [0, 90, 180, 270]),
            { ...BASE, digits: "persian", format: "words" },
            render,
            (done) => seen.push(done),
        );
        expect(seen).toEqual([1, 2, 3, 4]);
        expect((await PDFDocument.load(output)).getPageCount()).toBe(4);
    });

    it("refuses a file that is not a PDF", async () => {
        await expect(addPageNumbers(new Uint8Array([1, 2, 3]), BASE, render)).rejects.toThrow();
    });

    it("names the output file", () => {
        expect(numberedName("report.PDF")).toBe("report-numbered.pdf");
        expect(numberedName("")).toBe("document-numbered.pdf");
    });
});

import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { extractImages, imageName, toRgba, zipName, type PdfImage } from "./logic";

/** A PNG of 4 x 2 pixels, with a color type that has an alpha channel. */
const PNG = Uint8Array.from(
    atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAH0lEQVR4nA3IsQEAAAiDMGof93NlyBJgLxpVEEOj6gG+gAwJKx3JVgAAAABJRU5ErkJggg==",
    ),
    (char) => char.charCodeAt(0),
);

/** A pretend JPEG: the tool copies the bytes and never decodes them. */
const JPEG = Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4, 0xff, 0xd9]);

async function makePdf(): Promise<Uint8Array> {
    const document = await PDFDocument.create();
    const image = await document.embedPng(PNG);
    document.addPage([200, 200]).drawImage(image, { x: 0, y: 0, width: 40, height: 20 });
    // The same image on a second page is still one image.
    document.addPage([200, 200]).drawImage(image, { x: 10, y: 10, width: 40, height: 20 });
    return document.save();
}

describe("pdf images", () => {
    it("reads a flate image with its pages", async () => {
        const result = await extractImages(await makePdf(), { skipSmall: false });
        expect(result.skipped).toBe(0);
        expect(result.images).toHaveLength(1);
        const [image] = result.images as [PdfImage];
        expect(image).toMatchObject({ kind: "raw", width: 4, height: 2, pages: [1, 2] });
        if (image.kind !== "raw") throw new Error("raw expected");
        expect(image.channels).toBe(3);
        expect(image.pixels).toHaveLength(4 * 2 * 3);
        const rgba = toRgba(image);
        expect(rgba).toHaveLength(4 * 2 * 4);
    });

    it("skips small images when asked", async () => {
        expect((await extractImages(await makePdf(), { skipSmall: true })).images).toHaveLength(0);
    });

    it("keeps the bytes of a JPEG image", async () => {
        const document = await PDFDocument.create();
        const stream = document.context.stream(JPEG, {
            Type: "XObject",
            Subtype: "Image",
            Width: 64,
            Height: 64,
            ColorSpace: "DeviceRGB",
            BitsPerComponent: 8,
            Filter: "DCTDecode",
        });
        document.addPage();
        document.context.register(stream);
        const result = await extractImages(await document.save(), { skipSmall: true });
        expect(result.images).toHaveLength(1);
        const [image] = result.images as [PdfImage];
        expect(image.kind).toBe("jpeg");
        if (image.kind === "jpeg") expect(Array.from(image.data)).toEqual(Array.from(JPEG));
    });

    it("counts a CMYK JPEG and a JPEG 2000 image as skipped", async () => {
        const document = await PDFDocument.create();
        document.addPage();
        const make = (extra: Record<string, unknown>) =>
            document.context.register(
                document.context.stream(JPEG, {
                    Type: "XObject",
                    Subtype: "Image",
                    Width: 64,
                    Height: 64,
                    BitsPerComponent: 8,
                    ...extra,
                }),
            );
        make({ ColorSpace: "DeviceCMYK", Filter: "DCTDecode" });
        make({ ColorSpace: "DeviceRGB", Filter: "JPXDecode" });
        const result = await extractImages(await document.save(), { skipSmall: true });
        expect(result.images).toHaveLength(0);
        expect(result.skipped).toBe(2);
    });

    it("ignores a stencil mask", async () => {
        const document = await PDFDocument.create();
        document.addPage();
        document.context.register(
            document.context.stream(new Uint8Array(8), {
                Type: "XObject",
                Subtype: "Image",
                Width: 64,
                Height: 64,
                ImageMask: true,
                BitsPerComponent: 1,
            }),
        );
        const result = await extractImages(await document.save(), { skipSmall: true });
        expect(result).toMatchObject({ images: [], skipped: 0 });
    });

    it("handles a PDF without images", async () => {
        const document = await PDFDocument.create();
        document.addPage();
        expect(await extractImages(await document.save(), { skipSmall: true })).toEqual({
            images: [],
            skipped: 0,
            truncated: false,
        });
    });

    it("refuses a file that is not a PDF", async () => {
        await expect(
            extractImages(new Uint8Array([1, 2, 3]), { skipSmall: true }),
        ).rejects.toThrow();
    });

    it("names the files", () => {
        const base = { id: 7, pages: [3], width: 1, height: 1 };
        expect(imageName({ ...base, kind: "jpeg", data: JPEG }, 0)).toBe("page-3-image-001.jpg");
        expect(
            imageName(
                {
                    ...base,
                    pages: [],
                    kind: "raw",
                    channels: 1,
                    pixels: new Uint8Array(1),
                    alpha: null,
                },
                11,
            ),
        ).toBe("image-012.png");
        expect(zipName("book.PDF")).toBe("book-images.zip");
        expect(zipName("")).toBe("document-images.zip");
    });
});

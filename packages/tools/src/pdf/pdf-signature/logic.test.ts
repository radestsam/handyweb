import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import { shownSize, toFile } from "../shared/page-space";
import {
    addSignature,
    checkImage,
    MAX_IMAGE_BYTES,
    signedName,
    targetPages,
    type SignatureImage,
} from "./logic";

/** A PNG of 4 x 2 pixels. */
const PNG = Uint8Array.from(
    atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAH0lEQVR4nA3IsQEAAAiDMGof93NlyBJgLxpVEEOj6gG+gAwJKx3JVgAAAABJRU5ErkJggg==",
    ),
    (char) => char.charCodeAt(0),
);
const IMAGE: SignatureImage = { data: PNG, kind: "png" };
const PLACE = { cx: 0.5, cy: 0.5, width: 0.3 };

async function makePdf(pages: number, rotations: number[] = []): Promise<Uint8Array> {
    const document = await PDFDocument.create();
    for (let i = 0; i < pages; i++) {
        const page = document.addPage([300, 500]);
        const rotation = rotations[i];
        if (rotation) page.setRotation({ type: "degrees" as never, angle: rotation });
    }
    return document.save();
}

/** The number of image objects in a PDF. */
function imageCount(bytes: Uint8Array): number {
    return new TextDecoder("latin1").decode(bytes).match(/\/Subtype\s*\/Image/g)?.length ?? 0;
}

describe("pdf signature", () => {
    it("chooses the pages", () => {
        expect(targetPages("current", 2, 5)).toEqual([2]);
        expect(targetPages("first", 2, 5)).toEqual([1]);
        expect(targetPages("last", 2, 5)).toEqual([5]);
        expect(targetPages("all", 2, 3)).toEqual([1, 2, 3]);
    });

    it("maps a point and the size of a turned page", () => {
        expect(toFile(10, 20, 300, 500, 90)).toEqual([280, 10]);
        expect(toFile(10, 20, 300, 500, 180)).toEqual([290, 480]);
        expect(toFile(10, 20, 300, 500, 270)).toEqual([20, 490]);
        expect(shownSize(300, 500, 90)).toEqual({ width: 500, height: 300 });
        expect(shownSize(300, 500, 180)).toEqual({ width: 300, height: 500 });
    });

    it("accepts a PNG and a JPEG and refuses other files", () => {
        expect(checkImage(PNG).kind).toBe("png");
        expect(checkImage(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0])).kind).toBe("jpeg");
        expect(() => checkImage(new TextEncoder().encode("GIF89a not an image"))).toThrow();
        expect(() => checkImage(new Uint8Array(MAX_IMAGE_BYTES + 1))).toThrow();
    });

    it("stores the picture once for many pages", async () => {
        const source = await makePdf(3);
        const output = await addSignature(source, IMAGE, PLACE, [1, 2, 3]);
        expect((await PDFDocument.load(output)).getPageCount()).toBe(3);
        // The picture is stored once and used on all three pages.
        expect(imageCount(output)).toBe(1);
    });

    it("signs turned pages", async () => {
        const output = await addSignature(
            await makePdf(4, [0, 90, 180, 270]),
            IMAGE,
            PLACE,
            [1, 2, 3, 4],
        );
        expect((await PDFDocument.load(output)).getPageCount()).toBe(4);
    });

    it("rejects a page that is not in the file and a picture that is damaged", async () => {
        const source = await makePdf(2);
        await expect(addSignature(source, IMAGE, PLACE, [])).rejects.toThrow();
        await expect(addSignature(source, IMAGE, PLACE, [3])).rejects.toThrow();
        await expect(addSignature(source, IMAGE, PLACE, [0])).rejects.toThrow();
        await expect(
            addSignature(source, { data: PNG.slice(0, 20), kind: "png" }, PLACE, [1]),
        ).rejects.toThrow();
    });

    it("refuses a file that is not a PDF", async () => {
        await expect(addSignature(new Uint8Array([1, 2, 3]), IMAGE, PLACE, [1])).rejects.toThrow();
    });

    it("names the output file", () => {
        expect(signedName("contract.PDF")).toBe("contract-signed.pdf");
        expect(signedName("")).toBe("document-signed.pdf");
    });
});

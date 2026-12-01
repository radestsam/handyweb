import { PDFDict, PDFDocument, PDFName } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import {
    addImageOverlay,
    addPdfOverlay,
    addWatermark,
    placeOverlayPage,
    placeStamps,
    watermarkedName,
    type Stamp,
} from "./logic";

/** A PNG of 4 x 2 pixels. */
const PNG = Uint8Array.from(
    atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAH0lEQVR4nA3IsQEAAAiDMGof93NlyBJgLxpVEEOj6gG+gAwJKx3JVgAAAABJRU5ErkJggg==",
    ),
    (char) => char.charCodeAt(0),
);

/** The center of a stamp after pdf-lib turns it around its lower-left corner. */
function center(stamp: Stamp): [number, number] {
    const rad = (stamp.rotate * Math.PI) / 180;
    return [
        stamp.x + (stamp.width / 2) * Math.cos(rad) - (stamp.height / 2) * Math.sin(rad),
        stamp.y + (stamp.width / 2) * Math.sin(rad) + (stamp.height / 2) * Math.cos(rad),
    ];
}

describe("pdf watermark", () => {
    it("centers one stamp, turned or straight", () => {
        for (const angle of [0, 45]) {
            const [stamp] = placeStamps(600, 800, 0, 400, 100, {
                layout: "center",
                size: "medium",
                angle,
            });
            const [cx, cy] = center(stamp as Stamp);
            expect(cx).toBeCloseTo(300);
            expect(cy).toBeCloseTo(400);
            expect(stamp?.rotate).toBe(angle);
        }
        const [straight] = placeStamps(600, 800, 0, 400, 100, {
            layout: "center",
            size: "medium",
            angle: 0,
        });
        expect(straight?.width).toBeCloseTo(0.65 * 600);
        const [turned] = placeStamps(600, 800, 0, 400, 100, {
            layout: "center",
            size: "medium",
            angle: 45,
        });
        expect(turned?.width).toBeCloseTo(0.65 * 1000);
    });

    it("keeps a short text from getting taller than the page", () => {
        const [stamp] = placeStamps(600, 200, 0, 100, 100, {
            layout: "center",
            size: "large",
            angle: 0,
        });
        expect(stamp?.height).toBeCloseTo(160);
    });

    it("turns with a rotated page", () => {
        const [stamp] = placeStamps(600, 800, 90, 400, 100, {
            layout: "center",
            size: "medium",
            angle: 45,
        });
        expect(stamp?.rotate).toBe(135);
        const [cx, cy] = center(stamp as Stamp);
        expect(cx).toBeCloseTo(300);
        expect(cy).toBeCloseTo(400);
    });

    it("tiles the page", () => {
        const stamps = placeStamps(600, 800, 0, 400, 100, {
            layout: "tiled",
            size: "medium",
            angle: 45,
        });
        expect(stamps.length).toBeGreaterThan(6);
        for (const stamp of stamps) expect(stamp.width).toBeCloseTo(0.28 * 600);
    });

    it("draws the image on every page", async () => {
        const source = await PDFDocument.create();
        source.addPage([600, 800]);
        source.addPage([800, 600]);
        const done: number[] = [];
        const output = await addWatermark(
            await source.save(),
            PNG,
            { layout: "center", size: "medium", angle: 45, opacity: 0.3 },
            (count) => done.push(count),
        );
        expect(done).toEqual([1, 2]);
        const document = await PDFDocument.load(output);
        expect(document.getPageCount()).toBe(2);
        const raw = new TextDecoder("latin1").decode(output);
        // One image object, used on both pages, with a transparency state.
        expect(raw.match(/\/Subtype\s*\/Image/g)?.length).toBe(1);
        expect(raw).toContain("/ca 0.3");
    });

    it("names the output", () => {
        expect(watermarkedName("Deal.pdf")).toBe("Deal-watermarked.pdf");
    });
});

describe("pdf overlay", () => {
    it("fits and centers an overlay page", () => {
        const stamp = placeOverlayPage(600, 800, 0, 300, 300, 0);
        expect(stamp.width).toBeCloseTo(600);
        expect(stamp.height).toBeCloseTo(600);
        expect(center(stamp)).toEqual([expect.closeTo(300), expect.closeTo(400)]);
    });

    it("keeps the overlay upright on a turned page", () => {
        const stamp = placeOverlayPage(600, 800, 90, 300, 200, 0);
        // The shown page is 800 wide and 600 high, so the overlay is 800 by 533.33.
        expect(stamp.width).toBeCloseTo(800);
        expect(stamp.height).toBeCloseTo(533.33, 1);
        expect(stamp.rotate).toBe(90);
        expect(center(stamp)).toEqual([expect.closeTo(300), expect.closeTo(400)]);
    });

    it("cancels the turn of the overlay page", () => {
        expect(placeOverlayPage(600, 800, 90, 300, 200, 90).rotate).toBe(0);
        expect(placeOverlayPage(600, 800, 0, 300, 200, 270).rotate).toBe(-270);
    });

    it("puts a picture on every page", async () => {
        const document = await PDFDocument.create();
        document.addPage([300, 400]);
        document.addPage([300, 400]);
        const output = await addImageOverlay(
            await document.save(),
            { kind: "png", bytes: PNG },
            { layout: "center", size: "medium", angle: 0, opacity: 0.5 },
        );
        const result = await PDFDocument.load(output);
        expect(result.getPageCount()).toBe(2);
        for (const page of result.getPages()) {
            const xobjects = page.node.Resources()?.lookup(PDFName.of("XObject"), PDFDict);
            expect(xobjects?.keys().length).toBe(1);
        }
        await expect(
            addImageOverlay(
                await document.save(),
                { kind: "png", bytes: new Uint8Array(8) },
                { layout: "center", size: "medium", angle: 0, opacity: 1 },
            ),
        ).rejects.toThrow(/overlay picture/);
    });

    it("puts the first overlay page on every page, or the matching page", async () => {
        const base = await PDFDocument.create();
        for (let i = 0; i < 3; i++) base.addPage([300, 400]);
        const overlay = await PDFDocument.create();
        for (let i = 0; i < 2; i++)
            overlay.addPage([100, 100]).drawRectangle({ x: 10, y: 10, width: 50, height: 50 });
        const baseBytes = await base.save();
        const overlayBytes = await overlay.save();
        const first = await PDFDocument.load(
            await addPdfOverlay(baseBytes, overlayBytes, "first", 1),
        );
        const match = await PDFDocument.load(
            await addPdfOverlay(baseBytes, overlayBytes, "match", 1),
        );
        const used = (document: PDFDocument) =>
            document
                .getPages()
                .map(
                    (page) =>
                        page.node.Resources()?.lookupMaybe(PDFName.of("XObject"), PDFDict)?.keys()
                            .length ?? 0,
                );
        expect(used(first)).toEqual([1, 1, 1]);
        // The overlay has two pages, so the third page gets none.
        expect(used(match)).toEqual([1, 1, 0]);
    });

    it("refuses an overlay that is not a PDF", async () => {
        const base = await PDFDocument.create();
        base.addPage();
        await expect(
            addPdfOverlay(await base.save(), new TextEncoder().encode("hello"), "first", 1),
        ).rejects.toThrow();
    });
});

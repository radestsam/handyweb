import { PDFDocument } from "@cantoo/pdf-lib";
import { makeZip } from "@handyweb/core/files";
import { describe, expect, it } from "vitest";
import { comicPdfName, comicToPdf, isPageName, MAX_PAGES, readComic, sortPages } from "./logic";

/** A PNG of 4 x 2 pixels. */
const PNG = Uint8Array.from(
    atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAH0lEQVR4nA3IsQEAAAiDMGof93NlyBJgLxpVEEOj6gG+gAwJKx3JVgAAAABJRU5ErkJggg==",
    ),
    (char) => char.charCodeAt(0),
);

const zip = (names: string[], data: Uint8Array = PNG) =>
    makeZip(names.map((name) => ({ name, data })));

describe("cbz to pdf", () => {
    it("knows which names are pages", () => {
        expect(isPageName("1.png")).toBe(true);
        expect(isPageName("ch1/Page 02.JPG")).toBe(true);
        expect(isPageName("ComicInfo.xml")).toBe(false);
        expect(isPageName("__MACOSX/._1.png")).toBe(false);
        expect(isPageName(".hidden.png")).toBe(false);
        expect(isPageName("folder/")).toBe(false);
    });

    it("sorts names by number", () => {
        const names = sortPages(
            ["10.png", "2.png", "1.png", "b.png", "a.png"].map((name) => ({ name })),
        );
        expect(names.map((page) => page.name)).toEqual([
            "1.png",
            "2.png",
            "10.png",
            "a.png",
            "b.png",
        ]);
    });

    it("reads the pages of a comic in order", async () => {
        const pages = await readComic(
            zip(["10.png", "2.png", "1.png", "__MACOSX/._1.png", "ComicInfo.xml"]),
        );
        expect(pages.map((page) => page.name)).toEqual(["1.png", "2.png", "10.png"]);
        expect(Array.from(pages[0]?.bytes ?? [])).toEqual(Array.from(PNG));
    });

    it("drops a file that is not a picture, whatever its name says", async () => {
        const archive = makeZip([
            { name: "1.png", data: PNG },
            { name: "2.png", data: new TextEncoder().encode("not an image at all") },
        ]);
        expect((await readComic(archive)).map((page) => page.name)).toEqual(["1.png"]);
    });

    it("refuses a damaged RAR file, a file that is not a ZIP, and a ZIP without pictures", async () => {
        await expect(
            readComic(Uint8Array.from([0x52, 0x61, 0x72, 0x21, 0x1a, 0x07])),
        ).rejects.toThrow();
        await expect(readComic(new TextEncoder().encode("hello world"))).rejects.toThrow();
        await expect(readComic(zip(["notes.txt"]))).rejects.toThrow(/No pictures/);
        await expect(readComic(Uint8Array.from([0x50, 0x4b, 1, 2, 3, 4]))).rejects.toThrow();
    });

    it("refuses a comic with too many pages", async () => {
        const names = Array.from({ length: MAX_PAGES + 1 }, (_, i) => `${i}.png`);
        await expect(readComic(zip(names, PNG))).rejects.toThrow(/more than/);
    });

    it("builds a PDF with one page for each picture", async () => {
        const image = { kind: "png" as const, bytes: PNG, width: 4, height: 2 };
        const seen: number[] = [];
        const result = await comicToPdf([image, image, image], "a4", "none", (done) =>
            seen.push(done),
        );
        expect(result.pages).toBe(3);
        expect(seen).toEqual([1, 2, 3]);
        const document = await PDFDocument.load(result.bytes);
        expect(document.getPageCount()).toBe(3);
        await expect(comicToPdf([], "a4", "none")).rejects.toThrow();
    });

    it("names the PDF", () => {
        expect(comicPdfName("manga-01.CBZ")).toBe("manga-01.pdf");
        expect(comicPdfName("")).toBe("comic.pdf");
    });
});

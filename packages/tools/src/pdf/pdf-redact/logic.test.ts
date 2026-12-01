import { decodePDFRawStream, PDFDocument, PDFRawStream, StandardFonts } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import {
    checkRedactions,
    MAX_REDACTIONS,
    redactedName,
    redactPdf,
    type RenderRedacted,
} from "./logic";

/** A PNG of 4 x 2 pixels. */
const PNG = Uint8Array.from(
    atob(
        "iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAH0lEQVR4nA3IsQEAAAiDMGof93NlyBJgLxpVEEOj6gG+gAwJKx3JVgAAAABJRU5ErkJggg==",
    ),
    (char) => char.charCodeAt(0),
);
const render: RenderRedacted = async () => ({ png: PNG });

const SECRET = "SECRET 4471";
const PUBLIC = "PUBLIC LINE";

/** Two pages: a secret on page 1 and a public line on page 2. */
async function makePdf(): Promise<Uint8Array> {
    const document = await PDFDocument.create();
    const font = await document.embedFont(StandardFonts.Helvetica);
    document.addPage([300, 200]).drawText(SECRET, { x: 20, y: 150, size: 14, font });
    document.addPage([300, 200]).drawText(PUBLIC, { x: 20, y: 150, size: 14, font });
    document.setTitle("Secret Title");
    document.setAuthor("Jane Roe");
    document.setSubject("Secret subject");
    return document.save();
}

/**
 * True when the file holds the text anywhere: in a decoded stream or in an
 * object, as plain text or as a hex string. The file is read with the same
 * parser that a PDF viewer uses, so compressed streams count.
 */
async function holds(bytes: Uint8Array, text: string): Promise<boolean> {
    const document = await PDFDocument.load(bytes, { ignoreEncryption: true });
    const hex = [...text]
        .map((char) => char.charCodeAt(0).toString(16).padStart(2, "0"))
        .join("")
        .toUpperCase();
    // Text in a PDF string can also be UTF-16 (two bytes per letter).
    const wide = [...text]
        .map((char) => `00${char.charCodeAt(0).toString(16)}`)
        .join("")
        .toUpperCase();
    for (const [, object] of document.context.enumerateIndirectObjects()) {
        let dump: string;
        if (object instanceof PDFRawStream) {
            dump =
                object.dict.toString() +
                new TextDecoder("latin1").decode(decodePDFRawStream(object).decode());
        } else {
            dump = object.toString();
        }
        const upper = dump.toUpperCase();
        if (dump.includes(text) || upper.includes(hex) || upper.includes(wide)) return true;
    }
    return false;
}

const box = { page: 1, x: 10, y: 10, width: 100, height: 20 };

describe("pdf redact", () => {
    it("starts from a file that holds the secret", async () => {
        const source = await makePdf();
        expect(await holds(source, SECRET)).toBe(true);
        expect(await holds(source, PUBLIC)).toBe(true);
        expect(await holds(source, "Jane Roe")).toBe(true);
    });

    it("removes the text of a marked page and the metadata", async () => {
        const output = await redactPdf(await makePdf(), [box], render);
        expect(await holds(output, SECRET)).toBe(false);
        expect(await holds(output, "4471")).toBe(false);
        expect(await holds(output, "Secret Title")).toBe(false);
        expect(await holds(output, "Jane Roe")).toBe(false);
        expect(await holds(output, "Secret subject")).toBe(false);
    });

    it("keeps the pages without a box as they are", async () => {
        const output = await redactPdf(await makePdf(), [box], render);
        expect(await holds(output, PUBLIC)).toBe(true);
        const document = await PDFDocument.load(output);
        expect(document.getPageCount()).toBe(2);
        expect(document.getPage(0).getSize()).toEqual({ width: 300, height: 200 });
    });

    it("keeps the page size of a turned page as people see it", async () => {
        const source = await PDFDocument.create();
        const page = source.addPage([300, 200]);
        page.setRotation({ type: "degrees" as never, angle: 90 });
        const output = await redactPdf(await source.save(), [box], render);
        expect((await PDFDocument.load(output)).getPage(0).getSize()).toEqual({
            width: 200,
            height: 300,
        });
    });

    it("sends the boxes of each page to the renderer", async () => {
        const seen: [number, number][] = [];
        const spy: RenderRedacted = async (page, boxes) => {
            seen.push([page, boxes.length]);
            return { png: PNG };
        };
        await redactPdf(await makePdf(), [box, { ...box, y: 50 }, { ...box, page: 2 }], spy);
        expect(seen).toEqual([
            [1, 2],
            [2, 1],
        ]);
    });

    it("reports progress", async () => {
        const seen: number[] = [];
        await redactPdf(await makePdf(), [box, { ...box, page: 2 }], render, (done) =>
            seen.push(done),
        );
        expect(seen).toEqual([1, 2]);
    });

    it("rejects bad boxes", () => {
        expect(() => checkRedactions([], 2)).toThrow();
        expect(() => checkRedactions([{ ...box, page: 0 }], 2)).toThrow();
        expect(() => checkRedactions([{ ...box, page: 3 }], 2)).toThrow();
        expect(() =>
            checkRedactions(
                Array.from({ length: MAX_REDACTIONS + 1 }, () => box),
                2,
            ),
        ).toThrow();
        expect(() => checkRedactions([box], 2)).not.toThrow();
    });

    it("refuses a file that is not a PDF", async () => {
        await expect(redactPdf(new Uint8Array([1, 2, 3]), [box], render)).rejects.toThrow();
    });

    it("names the output file", () => {
        expect(redactedName("contract.PDF")).toBe("contract-redacted.pdf");
        expect(redactedName("")).toBe("document-redacted.pdf");
    });
});

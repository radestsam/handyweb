import type { PDFDocumentProxy } from "pdfjs-dist";
import { pageLines, type RichLine, type RichPiece } from "./markdown";
import { pageText, type TextPiece } from "./logic";

/** Reads the text of one page with pdf.js. */
export async function extractPage(pdf: PDFDocumentProxy, pageNumber: number): Promise<string> {
    const page = await pdf.getPage(pageNumber);
    try {
        const content = await page.getTextContent();
        const items = content.items.filter(
            (item): item is TextPiece & typeof item => "str" in item,
        );
        return pageText(items);
    } finally {
        page.cleanup();
    }
}

/** Reads the lines of one page with their text heights, for the Markdown output. */
export async function extractLines(pdf: PDFDocumentProxy, pageNumber: number): Promise<RichLine[]> {
    const page = await pdf.getPage(pageNumber);
    try {
        const content = await page.getTextContent();
        const items = content.items.filter(
            (item): item is RichPiece & typeof item => "str" in item,
        );
        return pageLines(items);
    } finally {
        page.cleanup();
    }
}

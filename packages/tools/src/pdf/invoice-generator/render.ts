import type { Invoice } from "./logic";
import { computeTotals, layoutInvoice, PRESETS } from "./logic";
import { renderDocument } from "../shared/canvas-pages";

/**
 * Draws the invoice on canvas pages and returns one PNG for each page. A
 * Persian invoice is mirrored: the start side is the right side. The totals
 * are worked out first, so an invalid invoice stops before any drawing.
 */
export function renderInvoice(invoice: Invoice): Promise<Uint8Array[]> {
    const totals = computeTotals(invoice);
    return renderDocument(
        JSON.stringify(invoice),
        PRESETS[invoice.jurisdiction].language === "fa",
        (measure) => layoutInvoice(invoice, totals, measure),
    );
}

import { PDFDocument } from "@cantoo/pdf-lib";
import { describe, expect, it } from "vitest";
import {
    computeTotals,
    localDigits,
    emptyItem,
    formatNumber,
    invoiceName,
    layoutInvoice,
    newInvoice,
    pagesToPdf,
    parseAmount,
    todayText,
    totalInWords,
    wrap,
    type Invoice,
    type Op,
} from "./logic";

/** A width guess for tests: half the font size for every character. */
const measure = (text: string, size: number) => text.length * size * 0.5;

const invoice = (overrides: Partial<Invoice> = {}): Invoice => ({
    ...newInvoice("other", new Date(2026, 11, 1)),
    seller: { name: "Acme Ltd", address: "1 Main Street", phone: "123", taxId: "T-1" },
    buyer: { name: "Bob", address: "", phone: "", taxId: "" },
    items: [
        { description: "Design work", quantity: "2", price: "100.50" },
        { description: "Hosting", quantity: "1", price: "49.99" },
    ],
    ...overrides,
});

const texts = (pages: Op[][]) =>
    pages.flatMap((page) => page.flatMap((op) => (op.kind === "text" ? [op.text] : [])));

describe("invoice totals", () => {
    it("adds the lines, the discount, and the tax", () => {
        const totals = computeTotals(invoice({ discount: "50", taxPercent: "20" }));
        expect(totals.lines.map((line) => line.total)).toEqual([201, 49.99]);
        expect(totals.subtotal).toBe(250.99);
        expect(totals.discount).toBe(50);
        expect(totals.tax).toBe(40.2);
        expect(totals.total).toBe(241.19);
    });

    it("rounds money to the decimals of the jurisdiction", () => {
        // Toman has no decimals: 3 x 33.33 is rounded for each line.
        const base = invoice({
            jurisdiction: "iran",
            items: [{ description: "x", quantity: "3", price: "33.33" }],
        });
        expect(computeTotals(base).lines[0]?.total).toBe(100);
        expect(computeTotals({ ...base, taxPercent: "9" }).tax).toBe(9);
    });

    it("reads Persian digits and separators", () => {
        expect(parseAmount("۱٬۲۵۰٫۵")).toBe(1250.5);
        expect(parseAmount("1,250")).toBe(1250);
        expect(parseAmount("-5")).toBeNull();
        expect(parseAmount("12abc")).toBeNull();
        expect(parseAmount("")).toBeNull();
        expect(parseAmount("1e30")).toBeNull();
    });

    it("ignores empty rows and refuses bad ones", () => {
        const items = [{ description: "A", quantity: "1", price: "5" }, emptyItem()];
        expect(computeTotals(invoice({ items })).lines).toHaveLength(1);
        expect(() => computeTotals(invoice({ items: [emptyItem()] }))).toThrow(/at least one/);
        expect(() =>
            computeTotals(invoice({ items: [{ description: "A", quantity: "0", price: "5" }] })),
        ).toThrow(/row 1/);
        expect(() =>
            computeTotals(invoice({ items: [{ description: "A", quantity: "1", price: "x" }] })),
        ).toThrow(/price/);
        expect(() =>
            computeTotals(invoice({ items: [{ description: "", quantity: "1", price: "5" }] })),
        ).toThrow(/description/);
        expect(() => computeTotals(invoice({ discount: "999999" }))).toThrow(
            /more than the subtotal/,
        );
        expect(() => computeTotals(invoice({ taxPercent: "150" }))).toThrow(/between 0 and 100/);
    });

    it("writes the total in Persian words for the Iran preset only", () => {
        const iran = invoice({ jurisdiction: "iran", currency: "تومان" });
        expect(totalInWords(1250, iran)).toBe("هزار و دویست و پنجاه تومان");
        expect(totalInWords(1250.5, iran)).toBeNull();
        expect(totalInWords(1250, invoice())).toBeNull();
    });

    it("formats numbers with the digits of the jurisdiction", () => {
        expect(formatNumber(1234567, "iran")).toBe("۱٬۲۳۴٬۵۶۷");
        expect(formatNumber(1234.5, "other")).toBe("1,234.5");
        expect(formatNumber(1234.5, "other", true)).toBe("1,234.50");
        expect(formatNumber(1234, "iran", true)).toBe("۱٬۲۳۴");
    });

    it("starts with today in the calendar of the jurisdiction", () => {
        expect(todayText("other", new Date(2026, 11, 1))).toBe("2026-12-01");
        expect(todayText("iran", new Date(2026, 11, 1))).toBe("1405/09/10");
    });
});

describe("invoice digits", () => {
    it("writes digits for the jurisdiction", () => {
        expect(localDigits("1405/09/10", "iran")).toBe("۱۴۰۵/۰۹/۱۰");
        expect(localDigits("A-12", "iran")).toBe("A-۱۲");
        expect(localDigits("A-12", "other")).toBe("A-12");
    });
});

describe("invoice layout", () => {
    it("puts the labels, the parties, the rows, and the totals on one page", () => {
        const data = invoice({ notes: "Pay within 14 days." });
        const pages = layoutInvoice(data, computeTotals(data), measure);
        expect(pages).toHaveLength(1);
        const all = texts(pages);
        for (const expected of [
            "Invoice",
            "Acme Ltd",
            "Bob",
            "Design work",
            "Hosting",
            "Subtotal",
            "Total due",
            "Pay within 14 days.",
            "Page 1 of 1",
        ])
            expect(all).toContain(expected);
        expect(all).toContain("250.99");
        expect(all).toContain("201.00");
        expect(all).toContain("Qty");
    });

    it("uses Persian labels and the words for the Iran preset", () => {
        const data = invoice({
            jurisdiction: "iran",
            date: "1405/09/10",
            currency: "تومان",
            taxPercent: "10",
            items: [{ description: "طراحی", quantity: "1", price: "1000" }],
        });
        const all = texts(layoutInvoice(data, computeTotals(data), measure));
        expect(all).toContain("فاکتور فروش");
        expect(all).toContain("شماره: ۱");
        expect(all).toContain("تاریخ: ۱۴۰۵/۰۹/۱۰");
        expect(all).toContain("تلفن: ۱۲۳");
        expect(all).toContain("۱٬۱۰۰ تومان");
        expect(all.some((text) => text.includes("هزار و صد تومان"))).toBe(true);
        expect(all.some((text) => text.includes("مالیات بر ارزش افزوده (۱۰%)"))).toBe(true);
    });

    it("breaks a long table over pages and repeats the header", () => {
        const items = Array.from({ length: 70 }, (_, i) => ({
            description: `Item ${i + 1}`,
            quantity: "1",
            price: "10",
        }));
        const data = invoice({ items });
        const pages = layoutInvoice(data, computeTotals(data), measure);
        expect(pages.length).toBeGreaterThan(1);
        for (const page of pages) {
            expect(page.some((op) => op.kind === "text" && op.text === "Description")).toBe(true);
            expect(page.some((op) => op.kind === "text" && op.text.startsWith("Page "))).toBe(true);
        }
        // The totals are on the last page only.
        expect(
            pages
                .slice(0, -1)
                .some((page) => page.some((op) => op.kind === "text" && op.text === "Total due")),
        ).toBe(false);
        expect(texts(pages.slice(-1))).toContain("Total due");
        const last = texts(pages).filter((text) => /^Item \d+$/.test(text));
        expect(last).toHaveLength(70);
    });

    it("keeps every text inside the page", () => {
        const data = invoice({
            items: [{ description: "w".repeat(400), quantity: "1", price: "1" }],
        });
        const pages = layoutInvoice(data, computeTotals(data), measure);
        for (const op of pages.flat()) if (op.kind === "text") expect(op.y).toBeLessThan(842);
    });

    it("wraps words and cuts a word that is too long", () => {
        expect(wrap("aa bb cc", 8, 4, false, measure)).toEqual(["aa", "bb", "cc"]);
        expect(wrap("abcdefgh", 8, 4, false, measure)).toEqual(["abcd", "efgh"]);
        expect(wrap("one\ntwo", 100, 4, false, measure)).toEqual(["one", "two"]);
    });
});

describe("invoice file", () => {
    it("puts each page image on an A4 page without metadata", async () => {
        const png = Uint8Array.from(
            atob(
                "iVBORw0KGgoAAAANSUhEUgAAAAQAAAACCAYAAAB/qH1jAAAAH0lEQVR4nA3IsQEAAAiDMGof93NlyBJgLxpVEEOj6gG+gAwJKx3JVgAAAABJRU5ErkJggg==",
            ),
            (char) => char.charCodeAt(0),
        );
        const bytes = await pagesToPdf([png, png]);
        const document = await PDFDocument.load(bytes);
        expect(document.getPageCount()).toBe(2);
        expect(document.getPage(0).getSize().width).toBeCloseTo(595.28);
        expect(document.getTitle()).toBeUndefined();
    });

    it("names the file from the invoice number", () => {
        expect(invoiceName(invoice({ number: " INV/2026 #7 " }))).toBe("invoice-INV-2026-7.pdf");
        expect(invoiceName(invoice({ number: "۱۲" }))).toBe("invoice-۱۲.pdf");
        expect(invoiceName(invoice({ number: "" }))).toBe("invoice-1.pdf");
    });
});

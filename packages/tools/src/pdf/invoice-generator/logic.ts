import { safeFileName } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import {
    gregorianToJalali,
    formatNumeric,
    todayGregorian,
} from "../../persian/jalali-converter/logic";
import { integerToWords } from "../../persian/number-to-words/logic";
import { pdfLib } from "../shared/pdflib";

export const MAX_ITEMS = 100;
export const MAX_FIELD = 200;
export const MAX_DESCRIPTION = 300;
export const MAX_NOTES = 1000;
/** Canvas pixels for each PDF point. */
export const PIXELS_PER_POINT = 2.5;

/** The rules and wording of a country. Iran uses Persian, Toman, and the Jalali calendar. */
export type Jurisdiction = "iran" | "other";

export interface Party {
    name: string;
    address: string;
    phone: string;
    taxId: string;
}

export interface Item {
    description: string;
    quantity: string;
    price: string;
}

export interface Invoice {
    jurisdiction: Jurisdiction;
    number: string;
    date: string;
    dueDate: string;
    seller: Party;
    buyer: Party;
    items: Item[];
    discount: string;
    taxPercent: string;
    currency: string;
    notes: string;
}

/** The starting values that change with the jurisdiction. */
export interface Preset {
    /** The language of the labels and the direction of the page. */
    language: "fa" | "en";
    currency: string;
    taxPercent: string;
    /** The number of decimal places in money. */
    decimals: number;
}

export const PRESETS: Record<Jurisdiction, Preset> = {
    iran: { language: "fa", currency: "تومان", taxPercent: "10", decimals: 0 },
    other: { language: "en", currency: "USD", taxPercent: "0", decimals: 2 },
};

const emptyParty = (): Party => ({ name: "", address: "", phone: "", taxId: "" });
export const emptyItem = (): Item => ({ description: "", quantity: "1", price: "" });

/** Today's date as text in the calendar of the jurisdiction: Jalali for Iran, ISO for others. */
export function todayText(jurisdiction: Jurisdiction, now = new Date()): string {
    const today = todayGregorian(now);
    if (jurisdiction === "iran") return formatNumeric(gregorianToJalali(today));
    const pad = (value: number) => String(value).padStart(2, "0");
    return `${today.year}-${pad(today.month)}-${pad(today.day)}`;
}

export function newInvoice(jurisdiction: Jurisdiction, now = new Date()): Invoice {
    const preset = PRESETS[jurisdiction];
    return {
        jurisdiction,
        number: "1",
        date: todayText(jurisdiction, now),
        dueDate: "",
        seller: emptyParty(),
        buyer: emptyParty(),
        items: [emptyItem()],
        discount: "",
        taxPercent: preset.taxPercent,
        currency: preset.currency,
        notes: "",
    };
}

const DIGITS: Record<string, string> = {};
for (const [i, ch] of [..."۰۱۲۳۴۵۶۷۸۹"].entries()) DIGITS[ch] = String(i);
for (const [i, ch] of [..."٠١٢٣٤٥٦٧٨٩"].entries()) DIGITS[ch] = String(i);

/** Reads a non-negative number with Persian, Arabic, or Latin digits. Returns null when it is not a number. */
export function parseAmount(text: string): number | null {
    const clean = [...text.trim()]
        .map((char) => DIGITS[char] ?? char)
        .join("")
        .replace(/[\s,٬']/g, "")
        .replace("٫", ".");
    if (!/^\d+(\.\d+)?$/.test(clean)) return null;
    const value = Number(clean);
    return Number.isFinite(value) && value <= 1e15 ? value : null;
}

const round = (value: number, decimals: number) => {
    const factor = 10 ** decimals;
    return Math.round((value + Number.EPSILON) * factor) / factor;
};

export interface Line {
    description: string;
    quantity: number;
    price: number;
    total: number;
}

export interface Totals {
    lines: Line[];
    subtotal: number;
    discount: number;
    tax: number;
    taxPercent: number;
    total: number;
}

const bad = (fa: string, en: string, detail?: string) =>
    new ToolFailure("invalid-input", { fa, en }, detail);

/**
 * Checks the invoice and works out the totals. A row with no text in any
 * field is ignored. Money is rounded to the decimals of the jurisdiction
 * after each step, so the lines add up to the subtotal on the page.
 */
export function computeTotals(invoice: Invoice): Totals {
    const decimals = PRESETS[invoice.jurisdiction].decimals;
    const lines: Line[] = [];
    for (const [index, item] of invoice.items.entries()) {
        if (item.description.trim() === "" && item.price.trim() === "") continue;
        const row = index + 1;
        const quantity = parseAmount(item.quantity);
        const price = parseAmount(item.price);
        if (item.description.trim() === "")
            throw bad(
                `شرح ردیف ${row} را بنویسید.`,
                `Write the description of row ${row}.`,
                "description",
            );
        if (quantity === null || quantity === 0)
            throw bad(
                `تعداد ردیف ${row} عدد درست نیست.`,
                `The quantity of row ${row} is not a valid number.`,
                "quantity",
            );
        if (price === null)
            throw bad(
                `قیمت ردیف ${row} عدد درست نیست.`,
                `The price of row ${row} is not a valid number.`,
                "price",
            );
        lines.push({
            description: item.description.trim(),
            quantity,
            price,
            total: round(quantity * price, decimals),
        });
    }
    if (lines.length === 0)
        throw bad("دست‌کم یک ردیف کالا یا خدمت بنویسید.", "Write at least one item row.", "items");
    const subtotal = round(
        lines.reduce((sum, line) => sum + line.total, 0),
        decimals,
    );
    const discount = invoice.discount.trim() === "" ? 0 : parseAmount(invoice.discount);
    if (discount === null)
        throw bad("تخفیف عدد درست نیست.", "The discount is not a valid number.", "discount");
    if (discount > subtotal)
        throw bad(
            "تخفیف از جمع ردیف‌ها بیشتر است.",
            "The discount is more than the subtotal.",
            "discount",
        );
    const taxPercent = invoice.taxPercent.trim() === "" ? 0 : parseAmount(invoice.taxPercent);
    if (taxPercent === null || taxPercent > 100)
        throw bad(
            "درصد مالیات باید بین ۰ و ۱۰۰ باشد.",
            "The tax rate must be between 0 and 100.",
            "tax",
        );
    const taxable = round(subtotal - discount, decimals);
    const tax = round((taxable * taxPercent) / 100, decimals);
    return { lines, subtotal, discount, tax, taxPercent, total: round(taxable + tax, decimals) };
}

/**
 * Formats a number for the page: Persian digits for Iran, Latin digits for
 * others. With `fixed`, money keeps all its decimal places (12.50, not 12.5).
 */
export function formatNumber(value: number, jurisdiction: Jurisdiction, fixed = false): string {
    const { language, decimals } = PRESETS[jurisdiction];
    return new Intl.NumberFormat(language === "fa" ? "fa-IR" : "en-US", {
        minimumFractionDigits: fixed ? decimals : 0,
        maximumFractionDigits: decimals === 0 ? 3 : decimals,
    }).format(value);
}

/** Writes the digits of a short text, such as a date or a phone number, in the digits of the jurisdiction. */
export function localDigits(text: string, jurisdiction: Jurisdiction): string {
    return jurisdiction === "iran"
        ? text.replace(/\d/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)] as string)
        : text;
}

/** The total in Persian words, with the currency. Only for a whole number in the Persian preset. */
export function totalInWords(total: number, invoice: Invoice): string | null {
    if (invoice.jurisdiction !== "iran" || !Number.isInteger(total) || total <= 0) return null;
    try {
        return `${integerToWords(BigInt(total))} ${invoice.currency.trim() || PRESETS.iran.currency}`;
    } catch {
        return null;
    }
}

/** True when the first letter with a direction is right-to-left (Persian, Arabic, Hebrew). */
export function isRtl(text: string): boolean {
    const match = /[\p{Script=Arabic}\p{Script=Hebrew}]|[A-Za-z\p{Script=Latin}]/u.exec(text);
    return match !== null && /[\p{Script=Arabic}\p{Script=Hebrew}]/u.test(match[0]);
}

export const LABELS = {
    fa: {
        title: "فاکتور فروش",
        number: "شماره",
        date: "تاریخ",
        due: "سررسید",
        seller: "فروشنده",
        buyer: "خریدار",
        phone: "تلفن",
        taxId: "شناسه مالیاتی",
        row: "ردیف",
        description: "شرح",
        quantity: "تعداد",
        price: "قیمت واحد",
        amount: "مبلغ",
        subtotal: "جمع",
        discount: "تخفیف",
        tax: "مالیات بر ارزش افزوده",
        total: "مبلغ قابل پرداخت",
        inWords: "به حروف",
        notes: "توضیحات",
        page: "برگهٔ",
        of: "از",
    },
    en: {
        title: "Invoice",
        number: "No.",
        date: "Date",
        due: "Due",
        seller: "From",
        buyer: "Bill to",
        phone: "Phone",
        taxId: "Tax ID",
        row: "#",
        description: "Description",
        quantity: "Qty",
        price: "Unit price",
        amount: "Amount",
        subtotal: "Subtotal",
        discount: "Discount",
        tax: "Tax",
        total: "Total due",
        inWords: "In words",
        notes: "Notes",
        page: "Page",
        of: "of",
    },
} as const;

/** A drawing step. Positions are in PDF points from the top-left corner, as for a left-to-right page. A right-to-left page is mirrored when it is drawn. */
export type Op =
    | {
          kind: "text";
          x: number;
          y: number;
          text: string;
          size: number;
          bold: boolean;
          align: "start" | "end" | "center";
          color: string;
      }
    | { kind: "line"; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
    | { kind: "rect"; x: number; y: number; width: number; height: number; fill: string };

export const PAGE = { width: 595.28, height: 841.89, margin: 40 };
const COLORS = {
    text: "#111827",
    muted: "#6b7280",
    line: "#d1d5db",
    head: "#f3f4f6",
    accent: "#1f2937",
};

export type Measure = (text: string, size: number, bold: boolean) => number;

/** Breaks text into lines that fit `maxWidth`. A word wider than a line is cut by characters. */
export function wrap(
    text: string,
    maxWidth: number,
    size: number,
    bold: boolean,
    measure: Measure,
): string[] {
    const out: string[] = [];
    for (const paragraph of text.split(/\r?\n/)) {
        let current = "";
        for (const word of paragraph.split(/ +/).filter((part) => part !== "")) {
            const next = current === "" ? word : `${current} ${word}`;
            if (measure(next, size, bold) <= maxWidth) {
                current = next;
                continue;
            }
            if (current !== "") out.push(current);
            current = "";
            let piece = "";
            for (const char of word) {
                if (measure(piece + char, size, bold) > maxWidth && piece !== "") {
                    out.push(piece);
                    piece = "";
                }
                piece += char;
            }
            current = piece;
        }
        out.push(current);
    }
    return out;
}

/**
 * Lays the invoice out on pages. The table header repeats on each page, and
 * the totals stay together. `measure` gives the width of a text, so the same
 * code works with canvas text in the browser and with a simple guess in tests.
 */
export function layoutInvoice(invoice: Invoice, totals: Totals, measure: Measure): Op[][] {
    const labels = LABELS[PRESETS[invoice.jurisdiction].language];
    const { width, height, margin } = PAGE;
    const inner = width - 2 * margin;
    const money = (value: number) => formatNumber(value, invoice.jurisdiction, true);
    const plain = (value: number) => formatNumber(value, invoice.jurisdiction);
    const digits = (value: string) => localDigits(value.trim(), invoice.jurisdiction);
    const currency = invoice.currency.trim();
    const pages: Op[][] = [[]];
    let ops = pages[0] as Op[];
    let y = margin;

    const text = (
        x: number,
        baseline: number,
        value: string,
        size: number,
        align: "start" | "end" | "center" = "start",
        bold = false,
        color = COLORS.text,
    ) => ops.push({ kind: "text", x, y: baseline, text: value, size, bold, align, color });
    const rule = (at: number, color = COLORS.line) =>
        ops.push({
            kind: "line",
            x1: margin,
            y1: at,
            x2: width - margin,
            y2: at,
            color,
            width: 0.6,
        });

    // Title and the invoice details.
    text(margin, y + 20, labels.title, 22, "start", true, COLORS.accent);
    const details = [
        `${labels.number}: ${digits(invoice.number)}`,
        `${labels.date}: ${digits(invoice.date)}`,
        ...(invoice.dueDate.trim() ? [`${labels.due}: ${digits(invoice.dueDate)}`] : []),
    ];
    for (const [i, line] of details.entries())
        text(width - margin, y + 10 + i * 14, line, 10, "end", false, COLORS.muted);
    y += Math.max(32, 10 + details.length * 14) + 12;
    rule(y);
    y += 16;

    // The two parties, side by side.
    const half = (inner - 20) / 2;
    const party = (title: string, data: Party, x: number): number => {
        let at = y;
        text(x, at + 9, title, 9, "start", true, COLORS.muted);
        at += 20;
        for (const line of wrap(data.name.trim(), half, 12, true, measure)) {
            text(x, at, line, 12, "start", true);
            at += 16;
        }
        const rows = [
            data.address.trim(),
            data.phone.trim() ? `${labels.phone}: ${digits(data.phone)}` : "",
            data.taxId.trim() ? `${labels.taxId}: ${digits(data.taxId)}` : "",
        ].filter((row) => row !== "");
        for (const row of rows)
            for (const line of wrap(row, half, 10, false, measure)) {
                text(x, at, line, 10);
                at += 14;
            }
        return at;
    };
    const left = party(labels.seller, invoice.seller, margin);
    const right = party(labels.buyer, invoice.buyer, margin + half + 20);
    y = Math.max(left, right) + 8;

    // The table. Column widths: row, description (the rest), quantity, price, amount.
    const columns = { row: 28, quantity: 52, price: 90, amount: 96 };
    const descriptionWidth =
        inner - columns.row - columns.quantity - columns.price - columns.amount;
    const x0 = margin;
    const x1 = x0 + columns.row;
    const x2 = x1 + descriptionWidth;
    const x3 = x2 + columns.quantity;
    const x4 = x3 + columns.price;
    const pad = 6;
    const header = () => {
        ops.push({ kind: "rect", x: margin, y, width: inner, height: 24, fill: COLORS.head });
        text(x0 + pad, y + 16, labels.row, 9, "start", true);
        text(x1 + pad, y + 16, labels.description, 9, "start", true);
        text(x3 - pad, y + 16, labels.quantity, 9, "end", true);
        text(x4 - pad, y + 16, labels.price, 9, "end", true);
        text(
            width - margin - pad,
            y + 16,
            `${labels.amount}${currency ? ` (${currency})` : ""}`,
            9,
            "end",
            true,
        );
        y += 24;
    };
    // The room the totals need: five lines, the words, and some space.
    const wordsText = totalInWords(totals.total, invoice);
    const totalsHeight = 6 * 18 + (wordsText ? 40 : 0) + 12;
    const bottom = height - margin - 24;
    const newPage = () => {
        ops = [];
        pages.push(ops);
        y = margin;
    };
    header();
    for (const [index, line] of totals.lines.entries()) {
        const lines = wrap(line.description, descriptionWidth - 2 * pad, 10, false, measure).slice(
            0,
            4,
        );
        const rowHeight = Math.max(22, lines.length * 14 + 8);
        if (y + rowHeight > bottom) {
            newPage();
            header();
        }
        text(x0 + pad, y + 15, plain(index + 1), 10, "start", false, COLORS.muted);
        for (const [i, part] of lines.entries()) text(x1 + pad, y + 15 + i * 14, part, 10);
        text(x3 - pad, y + 15, plain(line.quantity), 10, "end");
        text(x4 - pad, y + 15, money(line.price), 10, "end");
        text(width - margin - pad, y + 15, money(line.total), 10, "end");
        y += rowHeight;
        rule(y);
    }

    // The totals.
    if (y + totalsHeight > bottom) newPage();
    y += 14;
    const labelX = x3 - 60;
    const row = (label: string, value: string, bold = false, size = 10) => {
        text(labelX, y + 12, label, size, "start", bold);
        text(width - margin - pad, y + 12, value, size, "end", bold);
        y += 18;
    };
    row(labels.subtotal, money(totals.subtotal));
    if (totals.discount > 0) row(labels.discount, `- ${money(totals.discount)}`);
    if (totals.taxPercent > 0)
        row(`${labels.tax} (${plain(totals.taxPercent)}%)`, money(totals.tax));
    ops.push({
        kind: "line",
        x1: labelX,
        y1: y + 2,
        x2: width - margin,
        y2: y + 2,
        color: COLORS.accent,
        width: 1,
    });
    y += 6;
    row(labels.total, `${money(totals.total)}${currency ? ` ${currency}` : ""}`, true, 12);
    if (wordsText) {
        y += 4;
        for (const line of wrap(`${labels.inWords}: ${wordsText}`, inner, 10, false, measure)) {
            text(margin, y + 12, line, 10, "start", false, COLORS.muted);
            y += 14;
        }
    }

    // The notes.
    const notes = invoice.notes.trim();
    if (notes !== "") {
        const noteLines = wrap(notes, inner, 10, false, measure);
        y += 16;
        if (y + 20 + noteLines.length * 14 > bottom) newPage();
        text(margin, y + 9, labels.notes, 9, "start", true, COLORS.muted);
        y += 20;
        for (const line of noteLines) {
            if (y + 14 > bottom) newPage();
            text(margin, y + 10, line, 10);
            y += 14;
        }
    }

    // The page number on each page.
    for (const [index, page] of pages.entries())
        page.push({
            kind: "text",
            x: width / 2,
            y: height - margin + 4,
            text: `${labels.page} ${plain(index + 1)} ${labels.of} ${plain(pages.length)}`,
            size: 8,
            bold: false,
            align: "center",
            color: COLORS.muted,
        });
    return pages;
}

/** Puts one PNG on each A4 page of a PDF. The PDF has no metadata. */
export async function pagesToPdf(pngs: Uint8Array[]): Promise<Uint8Array> {
    const { PDFDocument } = await pdfLib();
    const pdf = await PDFDocument.create({ updateMetadata: false });
    for (const png of pngs) {
        const image = await pdf.embedPng(png);
        const page = pdf.addPage([PAGE.width, PAGE.height]);
        page.drawImage(image, { x: 0, y: 0, width: PAGE.width, height: PAGE.height });
    }
    return pdf.save();
}

/** The name of the PDF, from the invoice number. */
export function invoiceName(invoice: Invoice): string {
    const number = invoice.number
        .trim()
        .replace(/[^\p{L}\p{N}_-]+/gu, "-")
        .replace(/^-+|-+$/g, "");
    return safeFileName(`invoice-${number || "1"}.pdf`);
}

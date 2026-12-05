import { ToolFailure } from "@handyweb/core/runtime";
import { createZip, extractItem, listZip } from "../../encoding/zip-tool/logic";
import { MAX_CELLS, readTable, writeTable, type Delimiter, type Table } from "../csv-editor/logic";

/*
 * CSV to XLSX and XLSX to CSV without a spreadsheet library. The writer makes
 * a one-sheet workbook of plain values. It deflates the parts with the
 * compression streams of the browser, so it needs no compression package. The reader takes the values of the
 * cells, and the cached result of a formula. It does not calculate formulas,
 * and it ignores styles, charts, pictures, and merged cells. A cell with a
 * date format becomes an ISO date. The reader opens the file with the checked
 * ZIP reader of the ZIP tool, so an archive bomb is stopped.
 */

/** The limits of an Excel sheet. */
export const MAX_ROWS = 1_048_576;
export const MAX_COLUMNS = 16_384;
export const MAX_CELL_CHARS = 32_767;
/** The most XML that one part of a workbook can hold. */
const MAX_PART_BYTES = 250_000_000;

export interface ToXlsxOptions {
    delimiter: Delimiter | "auto";
    sheetName: string;
    /** Store a value such as 42 or 3.5 as a number. Text such as 007 stays text. */
    detectNumbers: boolean;
    /** Make the first row bold and keep it in view when the sheet scrolls. */
    header: boolean;
    /** Show the sheet from right to left, for Persian and Arabic. */
    rightToLeft: boolean;
}

export interface ToXlsxInput extends ToXlsxOptions {
    text: string;
}

export interface XlsxOutput {
    bytes: Uint8Array;
    rows: number;
    columns: number;
    /** Cells that were cut to the 32,767 characters that Excel allows. */
    truncated: number;
}

export interface Sheet {
    name: string;
    rows: Table;
}

export interface Workbook {
    sheets: Sheet[];
}

function invalid(fa: string, en: string, detail: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

/** A, B, …, Z, AA, … for a 0-based column. */
export function columnName(index: number): string {
    let name = "";
    for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26))
        name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
    return name;
}

/** The 0-based column of a cell reference such as AB12. */
export function columnIndex(reference: string): number {
    const letters = /^[A-Z]+/i.exec(reference)?.[0].toUpperCase() ?? "";
    let n = 0;
    for (const letter of letters) n = n * 26 + (letter.charCodeAt(0) - 64);
    return n - 1;
}

// ---- writer ----

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = "http://schemas.openxmlformats.org/spreadsheetml/2006/main";
const REL_NS = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";

// Control characters that XML 1.0 does not allow, and the two non-characters.
const BAD_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g;

export function escapeXml(text: string): string {
    return text
        .replace(BAD_XML, "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

/** A sheet name that Excel accepts: at most 31 characters, none of []:*?/\. */
export function cleanSheetName(name: string): string {
    const cleaned = Array.from(name.replace(/[[\]:*?/\\]/g, "_").trim())
        .slice(0, 31)
        .join("")
        .replace(/^'+|'+$/g, "");
    return cleaned === "" ? "Sheet1" : cleaned;
}

const NUMBER = /^-?(?:0|[1-9]\d*)(?:\.\d+)?$/;

/** A cell value that is safe to store as a number: no leading zero, at most 15 digits. */
export function isPlainNumber(value: string): boolean {
    if (!NUMBER.test(value) || value === "-0") return false;
    return (
        value
            .replace(/^-/, "")
            .replace(".", "")
            .replace(/^0+(?=\d)/, "").length <= 15
    );
}

export async function buildXlsx(rows: Table, options: ToXlsxOptions): Promise<XlsxOutput> {
    const columns = rows.reduce((max, row) => Math.max(max, row.length), 0);
    if (rows.length > MAX_ROWS || columns > MAX_COLUMNS)
        throw new ToolFailure(
            "too-large",
            {
                fa: "جدول از اندازه‌ای که اکسل می‌پذیرد (۱٬۰۴۸٬۵۷۶ سطر و ۱۶٬۳۸۴ ستون) بزرگ‌تر است.",
                en: "The table is larger than Excel allows (1,048,576 rows and 16,384 columns).",
            },
            "excel limits",
        );
    let truncated = 0;
    const lines: string[] = [];
    rows.forEach((row, r) => {
        const cells: string[] = [];
        row.forEach((raw, c) => {
            if (raw === "") return;
            const ref = `${columnName(c)}${r + 1}`;
            const style = options.header && r === 0 ? ' s="1"' : "";
            if (options.detectNumbers && isPlainNumber(raw)) {
                cells.push(`<c r="${ref}"${style}><v>${raw}</v></c>`);
                return;
            }
            let text = raw;
            if (Array.from(text).length > MAX_CELL_CHARS) {
                text = Array.from(text).slice(0, MAX_CELL_CHARS).join("");
                truncated += 1;
            }
            cells.push(
                `<c r="${ref}"${style} t="inlineStr"><is><t xml:space="preserve">${escapeXml(text)}</t></is></c>`,
            );
        });
        lines.push(`<row r="${r + 1}">${cells.join("")}</row>`);
    });
    const view =
        `<sheetView workbookViewId="0"${options.rightToLeft ? ' rightToLeft="1"' : ""}>` +
        (options.header && rows.length > 1
            ? '<pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/>'
            : "") +
        "</sheetView>";
    const sheet = `${XML_HEADER}<worksheet xmlns="${NS}"><sheetViews>${view}</sheetViews><sheetData>${lines.join("")}</sheetData></worksheet>`;
    const name = escapeXml(cleanSheetName(options.sheetName));
    const encoder = new TextEncoder();
    const strToU8 = (text: string) => encoder.encode(text);
    const files: Record<string, Uint8Array> = {
        "[Content_Types].xml": strToU8(
            `${XML_HEADER}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
        ),
        "_rels/.rels": strToU8(
            `${XML_HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL_NS}/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
        ),
        "xl/workbook.xml": strToU8(
            `${XML_HEADER}<workbook xmlns="${NS}" xmlns:r="${REL_NS}"><bookViews><workbookView/></bookViews><sheets><sheet name="${name}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
        ),
        "xl/_rels/workbook.xml.rels": strToU8(
            `${XML_HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL_NS}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${REL_NS}/styles" Target="styles.xml"/></Relationships>`,
        ),
        "xl/styles.xml": strToU8(
            `${XML_HEADER}<styleSheet xmlns="${NS}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>`,
        ),
        "xl/worksheets/sheet1.xml": strToU8(sheet),
    };
    // A fixed date keeps the output the same for the same input.
    const modified = new Date(2026, 0, 1);
    const bytes = await createZip(
        Object.entries(files).map(([name, data]) => ({ name, data, modified })),
        true,
    );
    return { bytes, rows: rows.length, columns, truncated };
}

export async function csvToXlsx(input: ToXlsxInput): Promise<XlsxOutput> {
    const { rows } = readTable({ text: input.text, delimiter: input.delimiter });
    if (rows.length === 0) throw invalid("جدول خالی است.", "The table is empty.", "empty");
    return await buildXlsx(rows, input);
}

// ---- reader ----

type Attributes = Record<string, string>;

const ENTITY = /&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi;
const NAMED: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

/** Decodes XML entities and the _xHHHH_ escapes that Excel writes for control characters. */
export function decodeXml(text: string): string {
    return text
        .replace(ENTITY, (_, body: string) => {
            if (body[0] === "#") {
                const code =
                    body[1]?.toLowerCase() === "x"
                        ? parseInt(body.slice(2), 16)
                        : parseInt(body.slice(1), 10);
                return Number.isFinite(code) && code > 0 && code <= 0x10ffff
                    ? String.fromCodePoint(code)
                    : "";
            }
            return NAMED[body.toLowerCase()] ?? "";
        })
        .replace(/_x([0-9A-Fa-f]{4})_/g, (_, hex: string) =>
            String.fromCharCode(parseInt(hex, 16)),
        );
}

const TOKEN =
    /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<(\/?)([A-Za-z_][\w:.-]*)((?:\s[^>]*?)?)(\/?)>|([^<]+)/g;
const ATTRIBUTE = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

function attributes(source: string): Attributes {
    const found: Attributes = {};
    for (const match of source.matchAll(ATTRIBUTE))
        found[match[1] as string] = decodeXml(match[2] ?? match[3] ?? "");
    return found;
}

interface Handlers {
    open?: (name: string, attrs: Attributes) => void;
    close?: (name: string) => void;
    text?: (text: string) => void;
}

/** A small XML reader for the parts of a workbook. It reads tags, attributes, and text. */
function scan(xml: string, handlers: Handlers): void {
    for (const match of xml.matchAll(TOKEN)) {
        const [, cdata, closing, name, attrSource, selfClosing, text] = match;
        if (cdata !== undefined) handlers.text?.(cdata);
        else if (text !== undefined) handlers.text?.(decodeXml(text));
        else if (name !== undefined) {
            const local = name.replace(/^.*:/, "");
            if (closing) handlers.close?.(local);
            else {
                handlers.open?.(local, attributes(attrSource ?? ""));
                if (selfClosing) handlers.close?.(local);
            }
        }
    }
}

/** The concatenated text of the `si` entries of the shared strings part. Phonetic runs are skipped. */
export function readSharedStrings(xml: string): string[] {
    const strings: string[] = [];
    let current = "";
    let inText = false;
    let phonetic = 0;
    scan(xml, {
        open(name) {
            if (name === "si") current = "";
            else if (name === "rPh") phonetic += 1;
            else if (name === "t" && phonetic === 0) inText = true;
        },
        close(name) {
            if (name === "si") strings.push(current);
            else if (name === "rPh") phonetic -= 1;
            else if (name === "t") inText = false;
        },
        text(text) {
            if (inText) current += text;
        },
    });
    return strings;
}

const BUILT_IN_DATES = new Set([
    14, 15, 16, 17, 18, 19, 20, 21, 22, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 45, 46, 47, 50, 51,
    52, 53, 54, 55, 56, 57, 58,
]);

function isDateFormat(code: string): boolean {
    const bare = code
        .replace(/"[^"]*"/g, "")
        .replace(/\[[^\]]*\]/g, "")
        .replace(/\\./g, "");
    return /[ymdhs]/i.test(bare);
}

/** For each cell format (style index), whether it shows a date or a time. */
export function readDateStyles(xml: string): boolean[] {
    const custom = new Map<number, string>();
    const styles: boolean[] = [];
    let inCellXfs = false;
    scan(xml, {
        open(name, attrs) {
            if (name === "numFmt") custom.set(Number(attrs.numFmtId), attrs.formatCode ?? "");
            else if (name === "cellXfs") inCellXfs = true;
            else if (name === "xf" && inCellXfs) {
                const id = Number(attrs.numFmtId ?? 0);
                const code = custom.get(id);
                styles.push(code !== undefined ? isDateFormat(code) : BUILT_IN_DATES.has(id));
            }
        },
        close(name) {
            if (name === "cellXfs") inCellXfs = false;
        },
    });
    return styles;
}

const pad = (n: number, size = 2) => String(n).padStart(size, "0");

/** An Excel serial date as an ISO date, or a time when the serial is below 1. */
export function serialToText(serial: number, date1904: boolean): string {
    const days = Math.floor(serial);
    const seconds = Math.round((serial - days) * 86400);
    const time = `${pad(Math.floor(seconds / 3600) % 24)}:${pad(Math.floor(seconds / 60) % 60)}:${pad(seconds % 60)}`;
    if (!date1904 && serial < 1) return time;
    // Excel counts 1900 as a leap year, so serials from 61 are one day high.
    const epoch = date1904 ? Date.UTC(1904, 0, 1) : Date.UTC(1899, 11, serial >= 61 ? 30 : 31);
    const date = new Date(epoch + days * 86_400_000);
    const day = `${pad(date.getUTCFullYear(), 4)}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())}`;
    return seconds === 0 ? day : `${day} ${time}`;
}

function numberText(raw: string): string {
    const value = Number(raw);
    return Number.isFinite(value) ? String(Number(value.toPrecision(15))) : raw;
}

export interface SheetContext {
    shared: string[];
    dateStyles: boolean[];
    date1904: boolean;
}

/** Reads the cells of one worksheet into a dense table. */
export function readSheet(xml: string, context: SheetContext): Table {
    const cells = new Map<number, Map<number, string>>();
    let rowIndex = -1;
    let nextRow = 0;
    let column = 0;
    let type = "";
    let style = -1;
    let value = "";
    let inValue = false;
    let inInline = false;
    let inText = false;
    let phonetic = 0;
    let count = 0;
    let maxRow = -1;
    let maxColumn = -1;
    scan(xml, {
        open(name, attrs) {
            if (name === "row") {
                rowIndex = attrs.r ? Number(attrs.r) - 1 : nextRow;
                nextRow = rowIndex + 1;
                column = 0;
            } else if (name === "c") {
                column = attrs.r ? columnIndex(attrs.r) : column;
                type = attrs.t ?? "";
                style = attrs.s ? Number(attrs.s) : -1;
                value = "";
            } else if (name === "v") inValue = true;
            else if (name === "is") inInline = true;
            else if (name === "rPh") phonetic += 1;
            else if (name === "t" && inInline && phonetic === 0) inText = true;
        },
        close(name) {
            if (name === "v") inValue = false;
            else if (name === "t") inText = false;
            else if (name === "rPh") phonetic -= 1;
            else if (name === "is") inInline = false;
            else if (name === "c") {
                let text = value;
                if (type === "s") text = context.shared[Number(value)] ?? "";
                else if (type === "b")
                    text = value === "1" ? "TRUE" : value === "0" ? "FALSE" : value;
                else if (type === "n" || type === "") {
                    if (value !== "") {
                        text =
                            style >= 0 &&
                            context.dateStyles[style] &&
                            Number.isFinite(Number(value))
                                ? serialToText(Number(value), context.date1904)
                                : numberText(value);
                    }
                }
                if (
                    text !== "" &&
                    column >= 0 &&
                    column < MAX_COLUMNS &&
                    rowIndex >= 0 &&
                    rowIndex < MAX_ROWS
                ) {
                    count += 1;
                    if (count > MAX_CELLS)
                        throw new ToolFailure(
                            "too-large",
                            {
                                fa: `برگه بیش از ${MAX_CELLS.toLocaleString("fa-IR")} خانه پر دارد.`,
                                en: `The sheet has more than ${MAX_CELLS.toLocaleString("en")} filled cells.`,
                            },
                            "cells",
                        );
                    let row = cells.get(rowIndex);
                    if (!row) cells.set(rowIndex, (row = new Map()));
                    row.set(column, text);
                    if (rowIndex > maxRow) maxRow = rowIndex;
                    if (column > maxColumn) maxColumn = column;
                }
                column += 1;
                value = "";
            }
        },
        text(text) {
            if (inValue || inText) value += text;
        },
    });
    const table: Table = [];
    for (let r = 0; r <= maxRow; r += 1) {
        const row = Array<string>(maxColumn + 1).fill("");
        for (const [c, text] of cells.get(r) ?? []) row[c] = text;
        table.push(row);
    }
    return table;
}

async function part(
    zip: Uint8Array,
    items: Map<string, ReturnType<typeof listZip>[number]>,
    name: string,
): Promise<string | null> {
    const item = items.get(name.replace(/^\//, "").toLowerCase());
    if (!item) return null;
    if (item.size > MAX_PART_BYTES)
        throw new ToolFailure(
            "too-large",
            { fa: "یکی از بخش‌های فایل بسیار بزرگ است.", en: "One part of the file is too large." },
            "part",
        );
    return new TextDecoder().decode(await extractItem(zip, item));
}

/** Reads every sheet of an XLSX file. */
export async function readWorkbook(zip: Uint8Array): Promise<Workbook> {
    if (zip.length >= 8 && zip[0] === 0xd0 && zip[1] === 0xcf && zip[2] === 0x11 && zip[3] === 0xe0)
        throw new ToolFailure(
            "unsupported",
            {
                fa: "این فایل قالب قدیمی .xls است. آن را در اکسل با «ذخیره به‌عنوان» به .xlsx تبدیل کنید.",
                en: "This is an old .xls file. Save it as .xlsx in Excel first.",
            },
            "xls",
        );
    let items: Map<string, ReturnType<typeof listZip>[number]>;
    try {
        items = new Map(listZip(zip).map((item) => [item.name.toLowerCase(), item]));
    } catch (error) {
        if (error instanceof ToolFailure) throw error;
        throw invalid(
            "این فایل یک فایل .xlsx معتبر نیست.",
            "This is not a valid .xlsx file.",
            "zip",
        );
    }
    const workbookXml = await part(zip, items, "xl/workbook.xml");
    if (workbookXml === null)
        throw invalid(
            "این فایل یک فایل .xlsx معتبر نیست.",
            "This is not a valid .xlsx file.",
            "workbook",
        );

    const sheets: Array<{ name: string; id: string }> = [];
    let date1904 = false;
    scan(workbookXml, {
        open(name, attrs) {
            if (name === "sheet")
                sheets.push({ name: attrs.name ?? "", id: attrs["r:id"] ?? attrs.id ?? "" });
            else if (name === "workbookPr")
                date1904 = attrs.date1904 === "1" || attrs.date1904 === "true";
        },
    });
    const targets = new Map<string, string>();
    const rels = await part(zip, items, "xl/_rels/workbook.xml.rels");
    if (rels)
        scan(rels, {
            open(name, attrs) {
                if (name === "Relationship" && attrs.Id && attrs.Target)
                    targets.set(
                        attrs.Id,
                        attrs.Target.startsWith("/") ? attrs.Target.slice(1) : `xl/${attrs.Target}`,
                    );
            },
        });
    const sharedXml = await part(zip, items, "xl/sharedStrings.xml");
    const stylesXml = await part(zip, items, "xl/styles.xml");
    const context: SheetContext = {
        shared: sharedXml ? readSharedStrings(sharedXml) : [],
        dateStyles: stylesXml ? readDateStyles(stylesXml) : [],
        date1904,
    };
    const result: Sheet[] = [];
    for (const sheet of sheets) {
        const target = targets.get(sheet.id);
        const xml = target ? await part(zip, items, target) : null;
        result.push({ name: sheet.name, rows: xml ? readSheet(xml, context) : [] });
    }
    if (result.length === 0)
        throw invalid("فایل هیچ برگه‌ای ندارد.", "The file has no sheets.", "no sheets");
    return { sheets: result };
}

export interface ToCsvOptions {
    delimiter: Delimiter;
    /** Start the file with a byte order mark, so Excel reads Persian text in UTF-8. */
    bom: boolean;
}

export function sheetToCsv(rows: Table, options: ToCsvOptions): string {
    const text = writeTable(rows, options.delimiter);
    return options.bom && text !== "" ? `﻿${text}` : text;
}

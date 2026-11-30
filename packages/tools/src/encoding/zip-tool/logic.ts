import { crc32 } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";

/*
 * A ZIP reader and writer on the compression streams of the browser
 * (deflate-raw). The reader checks the central directory before it opens any
 * entry, and it stops archive bombs: too many entries, too much data, too
 * high a compression ratio, or an entry that grows past its stated size.
 */

export const LIMITS = {
    /** The most entries that one archive can hold. */
    entries: 10_000,
    /** The most data that all the entries can hold together, uncompressed. */
    totalBytes: 1_000_000_000,
    /** The highest ratio of uncompressed to compressed size for a large entry. */
    ratio: 1_000,
    /** Entries smaller than this skip the ratio check. */
    ratioFloor: 1_000_000,
};

export interface ZipItem {
    /** The cleaned path: no leading "/", no "..", forward slashes. */
    name: string;
    directory: boolean;
    method: number;
    compressedSize: number;
    size: number;
    crc: number;
    date: Date | null;
    encrypted: boolean;
    /** The offset of the local header. */
    offset: number;
}

function invalid(fa: string, en: string, detail: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

function tooLarge(fa: string, en: string, detail: string): ToolFailure {
    return new ToolFailure("too-large", { fa, en }, detail);
}

// Code page 437, the old DOS character set, for names without the UTF-8 flag.
const CP437 =
    "ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜ¢£¥₧ƒáíóúñÑªº¿⌐¬½¼¡«»░▒▓│┤╡╢╖╕╣║╗╝╜╛┐└┴┬├─┼╞╟╚╔╩╦╠═╬╧╨╤╥╙╘╒╓╫╪┘┌█▄▌▐▀αßΓπΣσµτΦΘΩδ∞φε∩≡±≥≤⌠⌡÷≈°∙·√ⁿ²■\u00A0";

function decodeName(bytes: Uint8Array, utf8: boolean): string {
    if (utf8) return new TextDecoder().decode(bytes);
    try {
        // Many tools write UTF-8 names without the flag.
        return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    } catch {
        return Array.from(bytes, (byte) =>
            byte < 128 ? String.fromCharCode(byte) : CP437[byte - 128],
        ).join("");
    }
}

/** Makes a name safe to show and to save: no absolute path, no "..", no backslashes. */
export function cleanPath(name: string): string {
    return name
        .replace(/\\/g, "/")
        .split("/")
        .filter((part) => part !== "" && part !== "." && part !== "..")
        .join("/");
}

function dosDate(date: number, time: number): Date | null {
    const year = 1980 + (date >> 9);
    const month = ((date >> 5) & 15) - 1;
    const day = date & 31;
    if (day === 0 || month < 0 || month > 11) return null;
    return new Date(year, month, day, time >> 11, (time >> 5) & 63, (time & 31) * 2);
}

/** Reads the central directory: the list of entries, without their data. */
export function listZip(zip: Uint8Array): ZipItem[] {
    const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    // The end record is at most 22 + 65,535 (comment) bytes from the end.
    let end = -1;
    for (let at = zip.length - 22; at >= Math.max(0, zip.length - 22 - 65_535); at--) {
        if (view.getUint32(at, true) === 0x06054b50) {
            end = at;
            break;
        }
    }
    if (end < 0) {
        throw invalid(
            "این فایل ZIP نیست یا ناقص است.",
            "This is not a ZIP file, or it is not complete.",
            "no end record",
        );
    }
    const count = view.getUint16(end + 10, true);
    const size = view.getUint32(end + 12, true);
    let at = view.getUint32(end + 16, true);
    if (count === 0xffff || at === 0xffffffff || size === 0xffffffff) {
        throw new ToolFailure(
            "unsupported",
            {
                fa: "فایل‌های ZIP64 (بزرگ‌تر از ۴ گیگابایت) پشتیبانی نمی‌شوند.",
                en: "ZIP64 files (larger than 4 GB) are not supported.",
            },
            "zip64",
        );
    }
    if (count > LIMITS.entries) {
        throw tooLarge(
            `این ZIP بیش از ${LIMITS.entries.toLocaleString("fa-IR")} فایل دارد.`,
            `This ZIP holds more than ${LIMITS.entries.toLocaleString("en")} entries.`,
            "entries",
        );
    }
    if (at + size > end)
        throw invalid(
            "فهرست فایل‌های ZIP خراب است.",
            "The file list of the ZIP is damaged.",
            "directory",
        );

    const items: ZipItem[] = [];
    let total = 0;
    for (let i = 0; i < count; i++) {
        if (at + 46 > zip.length || view.getUint32(at, true) !== 0x02014b50) {
            throw invalid(
                "فهرست فایل‌های ZIP خراب است.",
                "The file list of the ZIP is damaged.",
                "central header",
            );
        }
        const flags = view.getUint16(at + 8, true);
        const method = view.getUint16(at + 10, true);
        const time = view.getUint16(at + 12, true);
        const date = view.getUint16(at + 14, true);
        const crc = view.getUint32(at + 16, true);
        const compressedSize = view.getUint32(at + 20, true);
        const entrySize = view.getUint32(at + 24, true);
        const nameLength = view.getUint16(at + 28, true);
        const extra = view.getUint16(at + 30, true);
        const comment = view.getUint16(at + 32, true);
        const offset = view.getUint32(at + 42, true);
        const raw = decodeName(zip.subarray(at + 46, at + 46 + nameLength), (flags & 0x0800) !== 0);
        const directory = raw.endsWith("/") || raw.endsWith("\\");
        total += entrySize;
        if (total > LIMITS.totalBytes) {
            throw tooLarge(
                "حجم باز شده این ZIP بیش از ۱ گیگابایت است.",
                "The contents of this ZIP are larger than 1 GB.",
                "total",
            );
        }
        if (entrySize > LIMITS.ratioFloor && entrySize > compressedSize * LIMITS.ratio) {
            throw tooLarge(
                "نسبت فشرده‌سازی یک فایل بیش از اندازه بالاست. این ZIP ممکن است بمب فشرده‌سازی باشد.",
                "One entry has a compression ratio that is too high. This ZIP can be a compression bomb.",
                "ratio",
            );
        }
        items.push({
            name: cleanPath(raw),
            directory,
            method,
            compressedSize,
            size: entrySize,
            crc,
            date: dosDate(date, time),
            encrypted: (flags & 1) !== 0,
            offset,
        });
        at += 46 + nameLength + extra + comment;
    }
    return items;
}

async function inflate(data: Uint8Array, limit: number): Promise<Uint8Array> {
    const stream = new Blob([data as BlobPart])
        .stream()
        .pipeThrough(new DecompressionStream("deflate-raw"));
    const reader = stream.getReader();
    const chunks: Uint8Array[] = [];
    let length = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        length += value.length;
        if (length > limit) {
            await reader.cancel();
            throw tooLarge(
                "یک فایل از اندازه گفته‌شده بزرگ‌تر شد. این ZIP ممکن است بمب فشرده‌سازی باشد.",
                "An entry grew past its stated size. This ZIP can be a compression bomb.",
                "grew",
            );
        }
        chunks.push(value);
    }
    const out = new Uint8Array(length);
    let at = 0;
    for (const chunk of chunks) {
        out.set(chunk, at);
        at += chunk.length;
    }
    return out;
}

/** Reads the data of one entry, and checks its size and its CRC-32. */
export async function extractItem(zip: Uint8Array, item: ZipItem): Promise<Uint8Array> {
    if (item.encrypted) {
        throw new ToolFailure(
            "unsupported",
            {
                fa: "فایل‌های رمزدار ZIP پشتیبانی نمی‌شوند.",
                en: "Encrypted ZIP entries are not supported.",
            },
            "encrypted",
        );
    }
    const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    if (item.offset + 30 > zip.length || view.getUint32(item.offset, true) !== 0x04034b50) {
        throw invalid(
            "یک فایل درون ZIP خراب است.",
            "An entry of the ZIP is damaged.",
            "local header",
        );
    }
    const start =
        item.offset +
        30 +
        view.getUint16(item.offset + 26, true) +
        view.getUint16(item.offset + 28, true);
    const data = zip.subarray(start, start + item.compressedSize);
    if (data.length !== item.compressedSize) {
        throw invalid(
            "یک فایل درون ZIP ناقص است.",
            "An entry of the ZIP is not complete.",
            "short",
        );
    }
    let out: Uint8Array;
    if (item.method === 0) out = data.slice();
    else if (item.method === 8) out = await inflate(data, item.size);
    else {
        throw new ToolFailure(
            "unsupported",
            {
                fa: `روش فشرده‌سازی ${item.method} پشتیبانی نمی‌شود.`,
                en: `Compression method ${item.method} is not supported.`,
            },
            `method ${item.method}`,
        );
    }
    if (out.length !== item.size || crc32(out) !== item.crc) {
        throw invalid(
            "داده یک فایل با CRC آن جور نیست. ZIP خراب است.",
            "The data of an entry does not match its CRC. The ZIP is damaged.",
            "crc",
        );
    }
    return out;
}

/* Writer */

export interface NewEntry {
    name: string;
    data: Uint8Array;
    modified: Date;
}

async function deflate(data: Uint8Array): Promise<Uint8Array> {
    const buffer = await new Response(
        new Blob([data as BlobPart]).stream().pipeThrough(new CompressionStream("deflate-raw")),
    ).arrayBuffer();
    return new Uint8Array(buffer);
}

function toDos(date: Date): { date: number; time: number } {
    const year = Math.min(Math.max(date.getFullYear(), 1980), 2107);
    return {
        date: ((year - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate(),
        time:
            (date.getHours() << 11) | (date.getMinutes() << 5) | Math.floor(date.getSeconds() / 2),
    };
}

/** Writes a ZIP. With `compress`, each entry is deflated, unless deflate makes it larger. */
export async function createZip(
    entries: readonly NewEntry[],
    compress: boolean,
): Promise<Uint8Array> {
    const encoder = new TextEncoder();
    const parts: Uint8Array[] = [];
    const centrals: Uint8Array[] = [];
    let offset = 0;
    const names = new Set<string>();
    for (const entry of entries) {
        // The same name twice would hide one of the files when the ZIP is opened.
        let name = cleanPath(entry.name) || "file";
        const dot = name.lastIndexOf(".");
        for (let n = 2; names.has(name); n++) {
            const base = cleanPath(entry.name) || "file";
            name = dot > 0 ? `${base.slice(0, dot)} (${n})${base.slice(dot)}` : `${base} (${n})`;
        }
        names.add(name);
        const nameBytes = encoder.encode(name);
        const crc = crc32(entry.data);
        let method = 0;
        let body = entry.data;
        if (compress && entry.data.length > 0) {
            const packed = await deflate(entry.data);
            if (packed.length < entry.data.length) {
                method = 8;
                body = packed;
            }
        }
        if (offset + body.length > 0xffffffff) {
            throw tooLarge(
                "ZIP بزرگ‌تر از ۴ گیگابایت می‌شود.",
                "The ZIP would be larger than 4 GB.",
                "zip64",
            );
        }
        const { date, time } = toDos(entry.modified);
        const local = new Uint8Array(30 + nameBytes.length);
        const lv = new DataView(local.buffer);
        lv.setUint32(0, 0x04034b50, true);
        lv.setUint16(4, 20, true);
        lv.setUint16(6, 0x0800, true);
        lv.setUint16(8, method, true);
        lv.setUint16(10, time, true);
        lv.setUint16(12, date, true);
        lv.setUint32(14, crc, true);
        lv.setUint32(18, body.length, true);
        lv.setUint32(22, entry.data.length, true);
        lv.setUint16(26, nameBytes.length, true);
        local.set(nameBytes, 30);

        const central = new Uint8Array(46 + nameBytes.length);
        const cv = new DataView(central.buffer);
        cv.setUint32(0, 0x02014b50, true);
        cv.setUint16(4, 20, true);
        cv.setUint16(6, 20, true);
        cv.setUint16(8, 0x0800, true);
        cv.setUint16(10, method, true);
        cv.setUint16(12, time, true);
        cv.setUint16(14, date, true);
        cv.setUint32(16, crc, true);
        cv.setUint32(20, body.length, true);
        cv.setUint32(24, entry.data.length, true);
        cv.setUint16(28, nameBytes.length, true);
        cv.setUint32(42, offset, true);
        central.set(nameBytes, 46);

        parts.push(local, body);
        centrals.push(central);
        offset += local.length + body.length;
    }
    const centralSize = centrals.reduce((sum, part) => sum + part.length, 0);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    const all = [...parts, ...centrals, end];
    const out = new Uint8Array(all.reduce((sum, part) => sum + part.length, 0));
    let at = 0;
    for (const part of all) {
        out.set(part, at);
        at += part.length;
    }
    return out;
}

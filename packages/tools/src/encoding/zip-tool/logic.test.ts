import { describe, expect, it } from "vitest";
import { crc32, makeZip } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { cleanPath, createZip, extractItem, LIMITS, listZip } from "./logic";

const text = (value: string) => new TextEncoder().encode(value);
const read = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

/** Raw deflate made by the compression stream of the runtime, as other ZIP tools write it. */
async function deflateRaw(data: Uint8Array): Promise<Uint8Array> {
    const stream = new Blob([data as BlobPart])
        .stream()
        .pipeThrough(new CompressionStream("deflate-raw"));
    return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** A one-entry ZIP with any header values, to make damaged and hostile files. */
function rawZip(options: {
    name: string;
    data: Uint8Array;
    method: number;
    size: number;
    crc: number;
    flags?: number;
}): Uint8Array {
    const name = text(options.name);
    const local = new Uint8Array(30 + name.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(6, options.flags ?? 0x0800, true);
    lv.setUint16(8, options.method, true);
    lv.setUint32(14, options.crc, true);
    lv.setUint32(18, options.data.length, true);
    lv.setUint32(22, options.size, true);
    lv.setUint16(26, name.length, true);
    local.set(name, 30);
    const central = new Uint8Array(46 + name.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(8, options.flags ?? 0x0800, true);
    cv.setUint16(10, options.method, true);
    cv.setUint16(14, (46 << 9) | (1 << 5) | 1, true);
    cv.setUint32(16, options.crc, true);
    cv.setUint32(20, options.data.length, true);
    cv.setUint32(24, options.size, true);
    cv.setUint16(28, name.length, true);
    central.set(name, 46);
    const end = new Uint8Array(22);
    const ev = new DataView(end.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(8, 1, true);
    ev.setUint16(10, 1, true);
    ev.setUint32(12, central.length, true);
    ev.setUint32(16, local.length + options.data.length, true);
    const out = new Uint8Array(local.length + options.data.length + central.length + 22);
    out.set(local);
    out.set(options.data, local.length);
    out.set(central, local.length + options.data.length);
    out.set(end, out.length - 22);
    return out;
}

describe("cleanPath", () => {
    it("removes absolute parts and ..", () => {
        expect(cleanPath("/etc/passwd")).toBe("etc/passwd");
        expect(cleanPath("../../a/./b\\c.txt")).toBe("a/b/c.txt");
        expect(cleanPath("پوشه/فایل.txt")).toBe("پوشه/فایل.txt");
    });
});

describe("createZip and listZip", () => {
    it("round-trips stored and deflated entries with Persian names", async () => {
        const modified = new Date(2026, 10, 30, 12, 30, 10);
        const zip = await createZip(
            [
                { name: "notes/سلام.txt", data: text("سلام ".repeat(200)), modified },
                { name: "tiny.bin", data: new Uint8Array([1, 2, 3]), modified },
                { name: "tiny.bin", data: new Uint8Array([4]), modified },
            ],
            true,
        );
        const items = listZip(zip);
        expect(items.map((item) => [item.name, item.method])).toEqual([
            ["notes/سلام.txt", 8],
            ["tiny.bin", 0],
            ["tiny (2).bin", 0],
        ]);
        expect(items[0]?.date).toEqual(modified);
        expect(read(await extractItem(zip, items[0]!))).toBe("سلام ".repeat(200));
        expect([...(await extractItem(zip, items[2]!))]).toEqual([4]);
    });

    it("reads the ZIPs of the core writer", async () => {
        const zip = makeZip([{ name: "a.txt", data: text("hi") }]);
        const [item] = listZip(zip);
        expect(read(await extractItem(zip, item!))).toBe("hi");
    });

    it("reads a deflated entry made by another writer", async () => {
        const data = text("hello hello hello hello");
        const zip = rawZip({
            name: "z.txt",
            data: await deflateRaw(data),
            method: 8,
            size: data.length,
            crc: crc32(data),
        });
        expect(read(await extractItem(zip, listZip(zip)[0]!))).toBe("hello hello hello hello");
    });
});

describe("archive bombs and damaged files", () => {
    it("rejects a ratio that is too high before it opens anything", () => {
        const zip = rawZip({
            name: "bomb",
            data: new Uint8Array(10),
            method: 8,
            size: LIMITS.ratioFloor + 1,
            crc: 0,
        });
        expect(() => listZip(zip)).toThrow(ToolFailure);
    });

    it("stops an entry that grows past its stated size", async () => {
        const data = new Uint8Array(100_000);
        const zip = rawZip({
            name: "liar",
            data: await deflateRaw(data),
            method: 8,
            size: 1000,
            crc: crc32(data),
        });
        await expect(extractItem(zip, listZip(zip)[0]!)).rejects.toThrow(ToolFailure);
    });

    it("checks the CRC, and refuses encrypted entries and unknown methods", async () => {
        const data = text("abc");
        const bad = rawZip({ name: "a", data, method: 0, size: 3, crc: 123 });
        await expect(extractItem(bad, listZip(bad)[0]!)).rejects.toThrow(ToolFailure);
        const locked = rawZip({
            name: "a",
            data,
            method: 0,
            size: 3,
            crc: crc32(data),
            flags: 0x0801,
        });
        await expect(extractItem(locked, listZip(locked)[0]!)).rejects.toThrow(ToolFailure);
        const bzip = rawZip({ name: "a", data, method: 12, size: 3, crc: crc32(data) });
        await expect(extractItem(bzip, listZip(bzip)[0]!)).rejects.toThrow(ToolFailure);
    });

    it("rejects a file that is not a ZIP", () => {
        expect(() => listZip(text("not a zip at all, just some text"))).toThrow(ToolFailure);
    });

    it("reads a name without the UTF-8 flag as CP437 when it is not UTF-8", () => {
        const zip = rawZip({
            name: "x",
            data: new Uint8Array(),
            method: 0,
            size: 0,
            crc: 0,
            flags: 0,
        });
        // Replace the name byte "x" (0x78) in the central header with 0x82 (é in CP437).
        const at = zip.length - 22 - 1;
        zip[at] = 0x82;
        expect(listZip(zip)[0]?.name).toBe("é");
    });
});

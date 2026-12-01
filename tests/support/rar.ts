/** Makes a RAR5 archive that stores the files without compression, for the CBR tests. */

function crc32(bytes: Uint8Array): number {
    let crc = ~0;
    for (const byte of bytes) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
    return ~crc >>> 0;
}

/** A RAR5 variable-length integer: 7 bits for each byte, low bits first. */
function vint(value: number): number[] {
    const out: number[] = [];
    let rest = value;
    while (rest >= 0x80) {
        out.push((rest & 0x7f) | 0x80);
        rest = Math.floor(rest / 0x80);
    }
    out.push(rest);
    return out;
}

const u32 = (value: number) => [
    value & 255,
    (value >>> 8) & 255,
    (value >>> 16) & 255,
    value >>> 24,
];

/** One block: the CRC32 of the header, the header size, and the header. */
function block(header: number[]): number[] {
    const sized = [...vint(header.length), ...header];
    return [...u32(crc32(Uint8Array.from(sized))), ...sized];
}

export function makeRar(files: { name: string; data: Uint8Array }[]): Buffer {
    const out: number[] = [0x52, 0x61, 0x72, 0x21, 0x1a, 0x07, 0x01, 0x00];
    // Main header: type 1, no flags, no archive flags.
    out.push(...block([1, 0, 0]));
    for (const file of files) {
        const name = Array.from(new TextEncoder().encode(file.name));
        const header = [
            2, // file header
            0x02, // a data area follows
            ...vint(file.data.length), // size of the data area
            0x04, // file flags: the CRC32 of the data is set
            ...vint(file.data.length), // unpacked size
            ...vint(0x20), // attributes
            ...u32(crc32(file.data)),
            ...vint(0), // compression: version 0, method 0 (stored)
            ...vint(0), // host: Windows
            ...vint(name.length),
            ...name,
        ];
        out.push(...block(header), ...file.data);
    }
    // End header: type 5, no flags, no end flags.
    out.push(...block([5, 0, 0]));
    return Buffer.from(out);
}

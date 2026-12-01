import { safeFileName, sniffBytes } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { htmlToMarkdown } from "./html-to-markdown";

/** The largest DOCX file, in bytes. */
export const MAX_FILE_BYTES = 50_000_000;
/** The largest total size of the unpacked parts of a DOCX, in bytes. */
export const MAX_UNPACKED_BYTES = 400_000_000;

export type Images = "skip" | "embed";

export interface Converted {
    markdown: string;
    /** The number of pictures in the document. */
    images: number;
    /** The number of notes from the converter, for example about a style it did not know. */
    warnings: number;
}

const fail = (fa: string, en: string, code: "invalid-input" | "too-large" = "invalid-input") =>
    new ToolFailure(code, { fa, en });

/** Reads the total unpacked size of a ZIP from its central directory, before anything is inflated. */
export function unpackedSize(bytes: Uint8Array): number | null {
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    // The end record is in the last 64 KB plus 22 bytes.
    for (let at = bytes.length - 22; at >= Math.max(0, bytes.length - 65_557); at--) {
        if (view.getUint32(at, true) !== 0x06054b50) continue;
        const count = view.getUint16(at + 10, true);
        let entry = view.getUint32(at + 16, true);
        let total = 0;
        for (let i = 0; i < count; i++) {
            if (entry + 46 > bytes.length || view.getUint32(entry, true) !== 0x02014b50)
                return null;
            total += view.getUint32(entry + 24, true);
            entry +=
                46 +
                view.getUint16(entry + 28, true) +
                view.getUint16(entry + 30, true) +
                view.getUint16(entry + 32, true);
        }
        return total;
    }
    return null;
}

/**
 * The input for mammoth. The browser build of mammoth reads an ArrayBuffer.
 * Its Node build, which the unit tests use, reads a Buffer.
 */
function input(bytes: Uint8Array): { arrayBuffer: ArrayBuffer } | { buffer: Uint8Array } {
    const node = (globalThis as { Buffer?: { from(data: Uint8Array): Uint8Array } }).Buffer;
    return node ? { buffer: node.from(bytes) } : { arrayBuffer: bytes.slice().buffer };
}

/**
 * Turns a DOCX file into Markdown with mammoth. Headings, lists, tables,
 * bold and italic text, links, and notes come from the Word styles. The
 * library reads only the file bytes and makes no network request. Pictures
 * are left out, or embedded in the text as data addresses. The HTML that
 * mammoth makes is turned into Markdown here, so tables keep their rows.
 */
export async function docxToMarkdown(bytes: Uint8Array, images: Images): Promise<Converted> {
    if (sniffBytes(bytes.subarray(0, 16)) !== "zip")
        throw fail(
            "این فایل DOCX نیست یا آسیب دیده است. فایل DOC قدیمی پشتیبانی نمی‌شود.",
            "This is not a DOCX file, or it is damaged. The old DOC format is not supported.",
        );
    // A small ZIP can unpack to a huge size, so the size is checked first.
    const unpacked = unpackedSize(bytes);
    if (unpacked !== null && unpacked > MAX_UNPACKED_BYTES)
        throw fail(
            "محتوای این فایل پس از باز شدن از اندازهٔ مجاز (۴۰۰ مگابایت) بزرگ‌تر است.",
            "The content of this file is larger than the limit (400 MB) when it is unpacked.",
            "too-large",
        );
    const mammoth = await import("mammoth");
    let count = 0;
    let result;
    try {
        result = await mammoth.convertToHtml(input(bytes), {
            convertImage:
                images === "embed"
                    ? mammoth.images.imgElement(async (image) => {
                          count++;
                          return {
                              src: `data:${image.contentType};base64,${await image.readAsBase64String()}`,
                          };
                      })
                    : mammoth.images.imgElement(async () => {
                          count++;
                          // An empty address is dropped when the HTML becomes Markdown.
                          return { src: "" };
                      }),
        });
    } catch {
        throw fail(
            "این فایل DOCX نیست یا آسیب دیده است.",
            "This is not a DOCX file, or it is damaged.",
        );
    }
    return {
        markdown: htmlToMarkdown(result.value),
        images: count,
        warnings: result.messages.length,
    };
}

/** The name of the Markdown file. */
export function markdownName(source: string): string {
    const base = source.replace(/\.docx$/i, "") || "document";
    return safeFileName(`${base}.md`);
}

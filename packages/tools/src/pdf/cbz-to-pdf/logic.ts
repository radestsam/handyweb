import { safeFileName, sniffBytes } from "@handyweb/core/files";
import { ToolFailure } from "@handyweb/core/runtime";
import { placeImage, type Margin, type PageSize, type PdfImage } from "../images-to-pdf/logic";

/** The largest comic file, in bytes. */
export const MAX_FILE_BYTES = 200_000_000;
/** The most pages in one comic. */
export const MAX_PAGES = 500;
/** The largest size of one picture, in bytes. */
export const MAX_IMAGE_BYTES = 50_000_000;
/** The largest size of all pictures together, in bytes. */
export const MAX_TOTAL_BYTES = 400_000_000;

export type { Margin, PageSize };

/** One picture of the comic, in the order of the pages. */
export interface ComicPage {
    name: string;
    bytes: Uint8Array;
}

const IMAGE_NAME = /\.(jpe?g|png|webp|gif|bmp)$/i;

/** True for a file name that can be a page: a picture that is not a hidden or a system file. */
export function isPageName(name: string): boolean {
    if (name.endsWith("/")) return false;
    const parts = name.split("/");
    if (parts.some((part) => part.startsWith(".") || part === "__MACOSX")) return false;
    return IMAGE_NAME.test(name);
}

const collator = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

/** Sorts names the way a person counts: page 2 comes before page 10. */
export function sortPages<T extends { name: string }>(pages: T[]): T[] {
    return [...pages].sort((a, b) => collator.compare(a.name, b.name));
}

const fail = (code: "invalid-input" | "too-large" | "unsupported", fa: string, en: string) =>
    new ToolFailure(code, { fa, en });

/**
 * Reads a CBZ (a ZIP file of pictures) or a CBR (a RAR file of pictures) and
 * returns the pages in order. The kind of archive and the type of each file
 * come from their first bytes, not from their names.
 */
export async function readComic(bytes: Uint8Array): Promise<ComicPage[]> {
    const head = bytes.subarray(0, 8);
    if (head[0] === 0x52 && head[1] === 0x61 && head[2] === 0x72 && head[3] === 0x21)
        return keepPictures(await (await import("./rar")).readRar(bytes));
    if (!(head[0] === 0x50 && head[1] === 0x4b))
        throw fail(
            "invalid-input",
            "این فایل CBZ (ZIP) یا CBR (RAR) نیست یا آسیب دیده است.",
            "This is not a CBZ (ZIP) or CBR (RAR) file, or it is damaged.",
        );
    const { unzipSync } = await import("fflate");
    let total = 0;
    let count = 0;
    let files: Record<string, Uint8Array>;
    try {
        files = unzipSync(bytes, {
            filter: (file) => {
                if (!isPageName(file.name)) return false;
                if (file.originalSize > MAX_IMAGE_BYTES)
                    throw fail(
                        "too-large",
                        "یکی از تصویرهای CBZ از اندازهٔ مجاز (۵۰ مگابایت) بزرگ‌تر است.",
                        "One picture in the CBZ is larger than the limit (50 MB).",
                    );
                total += file.originalSize;
                count++;
                if (count > MAX_PAGES)
                    throw fail(
                        "too-large",
                        `این CBZ بیش از ${MAX_PAGES} برگه دارد.`,
                        `This CBZ has more than ${MAX_PAGES} pages.`,
                    );
                if (total > MAX_TOTAL_BYTES)
                    throw fail(
                        "too-large",
                        "تصویرهای این CBZ روی هم از اندازهٔ مجاز (۴۰۰ مگابایت) بزرگ‌ترند.",
                        "The pictures in this CBZ are larger than the limit (400 MB) together.",
                    );
                return true;
            },
        });
    } catch (caught) {
        if (caught instanceof ToolFailure) throw caught;
        throw fail(
            "invalid-input",
            "این فایل CBZ (ZIP) نیست یا آسیب دیده است.",
            "This is not a CBZ (ZIP) file, or it is damaged.",
        );
    }
    return keepPictures(
        sortPages(Object.entries(files).map(([name, data]) => ({ name, bytes: data }))),
    );
}

/** Drops a file that is not a picture, whatever its name says, and checks that a page is left. */
function keepPictures(pages: ComicPage[]): ComicPage[] {
    const kept = pages.filter((page) => sniffBytes(page.bytes.subarray(0, 16)) !== "unknown");
    if (kept.length === 0)
        throw fail(
            "invalid-input",
            "تصویری در این آرشیو پیدا نشد.",
            "No pictures were found in this archive.",
        );
    return kept;
}

/** Makes a PDF with one picture on each page, in the order of the list. */
export async function comicToPdf(
    images: readonly PdfImage[],
    size: PageSize,
    margin: Margin,
    onProgress?: (done: number, total: number) => void,
): Promise<{ bytes: Uint8Array; pages: number }> {
    if (images.length === 0)
        throw fail(
            "invalid-input",
            "تصویری برای ساخت PDF نیست.",
            "There are no pictures to make a PDF.",
        );
    const { PDFDocument } = await import("@cantoo/pdf-lib");
    const pdf = await PDFDocument.create({ updateMetadata: false });
    for (const [index, image] of images.entries()) {
        let embedded;
        try {
            embedded =
                image.kind === "jpeg"
                    ? await pdf.embedJpg(image.bytes)
                    : await pdf.embedPng(image.bytes);
        } catch {
            throw fail(
                "invalid-input",
                `برگهٔ ${index + 1} خوانده نشد. شاید فایل آسیب دیده است.`,
                `Page ${index + 1} could not be read. The file may be damaged.`,
            );
        }
        const place = placeImage(image.width, image.height, size, margin);
        const page = pdf.addPage([place.pageWidth, place.pageHeight]);
        page.drawImage(embedded, {
            x: place.x,
            y: place.y,
            width: place.width,
            height: place.height,
        });
        onProgress?.(index + 1, images.length);
    }
    return { bytes: await pdf.save(), pages: pdf.getPageCount() };
}

/** The name of the PDF. */
export function comicPdfName(source: string): string {
    const base = source.replace(/\.(cbz|cbr|zip|rar)$/i, "") || "comic";
    return safeFileName(`${base}.pdf`);
}

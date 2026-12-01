import { ToolFailure } from "@handyweb/core/runtime";
import { toRgba, type PdfImage } from "./logic";

/** Makes a file of the image: a JPEG keeps its bytes, and raw pixels become a PNG. */
export async function imageBlob(image: PdfImage): Promise<Blob> {
    if (image.kind === "jpeg")
        return new Blob([image.data as Uint8Array<ArrayBuffer>], { type: "image/jpeg" });
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    if (!context)
        throw new ToolFailure("unsupported", {
            fa: "مرورگر Canvas ندارد.",
            en: "The browser has no canvas.",
        });
    const pixels = toRgba(image);
    context.putImageData(
        new ImageData(pixels as Uint8ClampedArray<ArrayBuffer>, image.width, image.height),
        0,
        0,
    );
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/png"));
    canvas.width = 0;
    canvas.height = 0;
    if (!blob)
        throw new ToolFailure("unsupported", {
            fa: "ساخت تصویر نشد. شاید تصویر برای این مرورگر بیش از اندازه بزرگ است.",
            en: "The image could not be made. It may be too large for this browser.",
        });
    return blob;
}

/**
 * Maps a point from the page as people see it (origin at the lower-left corner,
 * y up) to the page space of the file. `rotation` is the /Rotate value of the
 * page, and the width and height are the size of the page in the file.
 */
export function toFile(
    u: number,
    v: number,
    pageWidth: number,
    pageHeight: number,
    rotation: number,
): [number, number] {
    switch (((rotation % 360) + 360) % 360) {
        case 90:
            return [pageWidth - v, u];
        case 180:
            return [pageWidth - u, pageHeight - v];
        case 270:
            return [v, pageHeight - u];
        default:
            return [u, v];
    }
}

/** The size of the page as people see it. */
export function shownSize(
    pageWidth: number,
    pageHeight: number,
    rotation: number,
): { width: number; height: number } {
    const turned = (((rotation % 360) + 360) % 360) % 180 === 90;
    return turned
        ? { width: pageHeight, height: pageWidth }
        : { width: pageWidth, height: pageHeight };
}

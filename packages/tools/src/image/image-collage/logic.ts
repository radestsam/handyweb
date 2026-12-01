/*
 * The layout of a grid collage: equal cells in rows and columns with a gap
 * and an outer margin. Each image fills its cell (cover, cut to fit) or fits
 * inside it (contain, with the background around it).
 */

export type Fit = "cover" | "contain";

export interface Rect {
    x: number;
    y: number;
    width: number;
    height: number;
}

export interface CollageSpec {
    count: number;
    columns: number;
    /** The width of the whole image, in pixels. */
    width: number;
    /** The height of each cell divided by its width. */
    cellRatio: number;
    gap: number;
}

export interface CollageLayout {
    width: number;
    height: number;
    cells: Rect[];
}

export const MAX_IMAGES = 36;

/** A column count that makes the grid close to square. */
export function defaultColumns(count: number): number {
    return Math.max(1, Math.ceil(Math.sqrt(count)));
}

export function collageLayout(spec: CollageSpec): CollageLayout {
    const columns = Math.min(Math.max(1, Math.round(spec.columns)), Math.max(1, spec.count));
    const rows = Math.max(1, Math.ceil(spec.count / columns));
    const gap = Math.max(0, Math.round(spec.gap));
    const cellWidth = Math.max(1, Math.floor((spec.width - gap * (columns + 1)) / columns));
    const cellHeight = Math.max(1, Math.round(cellWidth * spec.cellRatio));
    const width = cellWidth * columns + gap * (columns + 1);
    const height = cellHeight * rows + gap * (rows + 1);
    const cells: Rect[] = [];
    for (let i = 0; i < spec.count; i++) {
        const row = Math.floor(i / columns);
        // The last row is centered when it is not full.
        const inRow = row === rows - 1 ? spec.count - row * columns : columns;
        const offset = Math.round(((columns - inRow) * (cellWidth + gap)) / 2);
        const column = i % columns;
        cells.push({
            x: gap + offset + column * (cellWidth + gap),
            y: gap + row * (cellHeight + gap),
            width: cellWidth,
            height: cellHeight,
        });
    }
    return { width, height, cells };
}

/** The part of the source to draw, and where, so the image covers or fits the cell. */
export function placeImage(
    source: { width: number; height: number },
    cell: Rect,
    fit: Fit,
): { from: Rect; to: Rect } {
    const scale =
        fit === "cover"
            ? Math.max(cell.width / source.width, cell.height / source.height)
            : Math.min(cell.width / source.width, cell.height / source.height);
    if (fit === "cover") {
        const width = cell.width / scale;
        const height = cell.height / scale;
        return {
            from: { x: (source.width - width) / 2, y: (source.height - height) / 2, width, height },
            to: cell,
        };
    }
    const width = source.width * scale;
    const height = source.height * scale;
    return {
        from: { x: 0, y: 0, width: source.width, height: source.height },
        to: {
            x: cell.x + (cell.width - width) / 2,
            y: cell.y + (cell.height - height) / 2,
            width,
            height,
        },
    };
}

import { describe, expect, it } from "vitest";
import { collageLayout, defaultColumns, placeImage } from "./logic";

describe("defaultColumns", () => {
    it("makes a grid close to square", () => {
        expect([1, 2, 4, 5, 9, 10].map(defaultColumns)).toEqual([1, 2, 2, 3, 3, 4]);
    });
});

describe("collageLayout", () => {
    it("places equal cells with gaps", () => {
        expect(collageLayout({ count: 4, columns: 2, width: 1010, cellRatio: 1, gap: 10 })).toEqual(
            {
                width: 1010,
                height: 1010,
                cells: [
                    { x: 10, y: 10, width: 490, height: 490 },
                    { x: 510, y: 10, width: 490, height: 490 },
                    { x: 10, y: 510, width: 490, height: 490 },
                    { x: 510, y: 510, width: 490, height: 490 },
                ],
            },
        );
    });

    it("centers a last row that is not full", () => {
        const layout = collageLayout({ count: 3, columns: 2, width: 410, cellRatio: 0.5, gap: 10 });
        expect(layout.height).toBe(220);
        expect(layout.cells[2]).toEqual({ x: 110, y: 115, width: 190, height: 95 });
    });

    it("never uses more columns than images", () => {
        expect(
            collageLayout({ count: 2, columns: 5, width: 300, cellRatio: 1, gap: 0 }).cells,
        ).toHaveLength(2);
        expect(
            collageLayout({ count: 2, columns: 5, width: 300, cellRatio: 1, gap: 0 }).cells[1]?.x,
        ).toBe(150);
    });
});

describe("placeImage", () => {
    const cell = { x: 0, y: 0, width: 100, height: 100 };

    it("covers the cell by cutting the long side", () => {
        expect(placeImage({ width: 200, height: 100 }, cell, "cover")).toEqual({
            from: { x: 50, y: 0, width: 100, height: 100 },
            to: cell,
        });
    });

    it("fits inside the cell with space around", () => {
        expect(placeImage({ width: 200, height: 100 }, cell, "contain")).toEqual({
            from: { x: 0, y: 0, width: 200, height: 100 },
            to: { x: 0, y: 25, width: 100, height: 50 },
        });
    });
});

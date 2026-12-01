import { describe, expect, it } from "vitest";
import {
    comparePages,
    diffPixels,
    MAX_PARTS,
    normalizePageText,
    percentDifferent,
    summarize,
} from "./logic";

describe("pdf compare text", () => {
    it("ignores spacing and empty lines", () => {
        expect(normalizePageText("  a   b \n\n  c\r\n")).toBe("a b\nc");
    });

    it("marks the same page, a changed page, and a page that one file has", () => {
        const result = comparePages(
            ["one\ntwo", "alpha\nbeta", "only left"],
            ["one \n two", "alpha\ngamma"],
        );
        expect(result.map((page) => page.status)).toEqual(["same", "changed", "only-a"]);
        expect(result[1]?.parts).toEqual([
            { kind: "removed", text: "beta" },
            { kind: "added", text: "gamma" },
        ]);
        expect(result[2]?.parts).toEqual([{ kind: "removed", text: "only left" }]);
        const reverse = comparePages(["x"], ["x", "extra"]);
        expect(reverse[1]).toMatchObject({
            status: "only-b",
            parts: [{ kind: "added", text: "extra" }],
        });
    });

    it("compares Persian text", () => {
        const [page] = comparePages(["سلام دنیا"], ["سلام جهان"]);
        expect(page?.status).toBe("changed");
        expect(page?.parts.map((part) => part.kind)).toEqual(["removed", "added"]);
    });

    it("keeps a limited number of parts", () => {
        const a = Array.from({ length: MAX_PARTS + 50 }, (_, i) => `a${i}`).join("\n");
        const b = Array.from({ length: MAX_PARTS + 50 }, (_, i) => `b${i}`).join("\n");
        const [page] = comparePages([a], [b]);
        expect(page?.parts.length).toBeLessThanOrEqual(MAX_PARTS);
    });

    it("counts the statuses", () => {
        const pages = comparePages(["a", "b", "c"], ["a", "x"]);
        expect(summarize(pages)).toEqual({ same: 1, changed: 1, onlyA: 1, onlyB: 0 });
    });
});

describe("pdf compare pixels", () => {
    const white = [255, 255, 255, 255];
    const black = [0, 0, 0, 255];

    it("finds no difference in equal pictures", () => {
        const a = Uint8ClampedArray.from([...white, ...black]);
        const diff = diffPixels(a, a);
        expect(diff.different).toBe(0);
        expect(percentDifferent(diff)).toBe(0);
    });

    it("paints the different pixels red", () => {
        const a = Uint8ClampedArray.from([...white, ...black, ...white, ...white]);
        const b = Uint8ClampedArray.from([...white, ...white, ...white, ...white]);
        const diff = diffPixels(a, b);
        expect(diff.different).toBe(1);
        expect(percentDifferent(diff)).toBe(25);
        expect(Array.from(diff.image.slice(4, 8))).toEqual([220, 38, 38, 255]);
        expect(diff.image[3]).toBe(255);
    });

    it("ignores a small change in color", () => {
        const a = Uint8ClampedArray.from(white);
        const b = Uint8ClampedArray.from([250, 250, 250, 255]);
        expect(diffPixels(a, b).different).toBe(0);
    });

    it("handles empty pictures", () => {
        expect(percentDifferent(diffPixels(new Uint8ClampedArray(), new Uint8ClampedArray()))).toBe(
            0,
        );
    });
});

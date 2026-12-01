// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { frameScheduler, previewScale, scaledSize } from "./preview";

describe("previewScale", () => {
    it("fits the long side in the preview and never enlarges", () => {
        expect(previewScale(4000, 3000)).toBe(0.3);
        expect(previewScale(300, 6000, 1200)).toBe(0.2);
        expect(previewScale(800, 600)).toBe(1);
    });
});

describe("scaledSize", () => {
    it("rounds and keeps at least one pixel", () => {
        expect(scaledSize(4000, 3000, 0.3)).toEqual({ width: 1200, height: 900 });
        expect(scaledSize(1, 10000, 0.1)).toEqual({ width: 1, height: 1000 });
    });
});

describe("frameScheduler", () => {
    it("runs only the last request of a frame", async () => {
        const runs: number[] = [];
        const scheduler = frameScheduler();
        scheduler.request(() => runs.push(1));
        scheduler.request(() => runs.push(2));
        await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
        expect(runs).toEqual([2]);
        scheduler.request(() => runs.push(3));
        scheduler.cancel();
        await new Promise((resolve) => requestAnimationFrame(() => setTimeout(resolve, 0)));
        expect(runs).toEqual([2]);
    });
});

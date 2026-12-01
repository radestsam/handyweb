import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { niceScale, readChartData } from "./logic";

describe("readChartData", () => {
    it("reads labels and number series, and skips text columns", () => {
        expect(readChartData('month,sales,note,cost\nJan,1200,ok,800\nFeb,"1,500",x,\n')).toEqual({
            labels: ["Jan", "Feb"],
            series: [
                { name: "sales", values: [1200, 1500] },
                { name: "cost", values: [800, 0] },
            ],
        });
    });

    it("reads Persian digits and percentages", () => {
        expect(readChartData("ماه;فروش\nفروردین;۱۲٫۵\nاردیبهشت;۴۰%").series[0]?.values).toEqual([
            12.5, 40,
        ]);
    });

    it("rejects tables without numbers or rows", () => {
        expect(() => readChartData("a,b\nx,y")).toThrow(ToolFailure);
        expect(() => readChartData("a,b")).toThrow(ToolFailure);
        expect(() => readChartData("a\n1")).toThrow(ToolFailure);
    });
});

describe("niceScale", () => {
    it("starts at zero and uses round steps", () => {
        expect(niceScale(12, 87)).toEqual({ min: 0, max: 100, step: 20 });
        expect(niceScale(-30, 45)).toEqual({ min: -40, max: 60, step: 20 });
        expect(niceScale(5, 5)).toEqual({ min: 0, max: 5, step: 1 });
        expect(niceScale(0, 0.7)).toEqual({ min: 0, max: 0.8, step: 0.2 });
    });
});

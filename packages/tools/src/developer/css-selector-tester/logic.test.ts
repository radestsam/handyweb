// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { specificity, splitList, testSelector } from "./logic";

describe("splitList", () => {
    it("splits on top-level commas only", () => {
        expect(splitList("a, b:is(c, d), [x=','] ")).toEqual(["a", "b:is(c, d)", "[x=',']"]);
    });
});

describe("specificity", () => {
    it.each([
        ["*", [0, 0, 0]],
        ["li", [0, 0, 1]],
        ["ul li", [0, 0, 2]],
        ["ul > li.item", [0, 1, 2]],
        ["#nav .item a:hover", [1, 2, 1]],
        ["a[href^='https']::before", [0, 1, 2]],
        [":is(#a, .b) p", [1, 0, 1]],
        [":where(#a) p", [0, 0, 1]],
        ["li:not(.done, #x)", [1, 0, 1]],
        ["li:nth-child(2n of .x)", [0, 2, 1]],
    ] as const)("%s", (selector, expected) => {
        expect(specificity(selector)).toEqual(expected);
    });
});

describe("testSelector", () => {
    const html = `<ul id="list"><li class="item">One</li><li class="item done">Two <b>bold</b></li><li>سه</li></ul><script>window.x = 1</script>`;

    it("finds elements with paths and opening tags", () => {
        const result = testSelector(html, "li.item");
        expect(result.total).toBe(2);
        expect(result.matches[1]).toEqual({
            path: "html > body:nth-child(2) > ul#list > li:nth-child(2)",
            tag: '<li class="item done">',
            text: "Two bold",
        });
        expect(result.specificities).toEqual([{ selector: "li.item", value: [0, 1, 1] }]);
    });

    it("does not run scripts", () => {
        testSelector(html, "script");
        expect((window as unknown as { x?: number }).x).toBeUndefined();
    });

    it("rejects an invalid selector", () => {
        expect(() => testSelector(html, "li..x")).toThrow(ToolFailure);
    });
});

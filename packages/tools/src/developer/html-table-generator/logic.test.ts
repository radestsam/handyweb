// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { buildTable, parseGrid, resize } from "./logic";

describe("parseGrid", () => {
    it("reads tab-separated rows and fills short rows", () => {
        expect(parseGrid("a\tb\tc\r\n1\n")).toEqual([
            ["a", "b", "c"],
            ["1", "", ""],
        ]);
    });
});

describe("resize", () => {
    it("keeps cells and adds or cuts rows and columns", () => {
        expect(
            resize(
                [
                    ["a", "b"],
                    ["c", "d"],
                ],
                3,
                1,
            ),
        ).toEqual([["a"], ["c"], [""]]);
        expect(resize([], 0, 0)).toEqual([[""]]);
    });
});

describe("buildTable", () => {
    it("writes an accessible table with escaped text", () => {
        expect(
            buildTable({
                cells: [
                    ["Name", "City"],
                    ["<Sara>", "Tehran & Karaj"],
                ],
                caption: "Users",
                headerRow: true,
                headerColumn: true,
                className: "users",
                style: false,
            }),
        ).toBe(`<table class="users">
  <caption>Users</caption>
  <thead>
    <tr>
      <th scope="col">Name</th>
      <th scope="col">City</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">&lt;Sara&gt;</th>
      <td>Tehran &amp; Karaj</td>
    </tr>
  </tbody>
</table>
`);
    });

    it("writes a body only, with style, and parses back", () => {
        const html = buildTable({
            cells: [["1", "2"]],
            caption: "",
            headerRow: false,
            headerColumn: false,
            className: "",
            style: true,
        });
        const doc = new DOMParser().parseFromString(html, "text/html");
        expect(doc.querySelector("thead")).toBeNull();
        expect([...doc.querySelectorAll("td")].map((td) => td.textContent)).toEqual(["1", "2"]);
        expect(doc.querySelector("style")).not.toBeNull();
    });
});

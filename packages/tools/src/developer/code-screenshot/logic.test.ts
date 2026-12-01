import { describe, expect, it } from "vitest";
import { layout, tokenize, tokenizeLine } from "./logic";

const kinds = (line: string) => tokenizeLine(line, false).tokens.map((t) => `${t.kind}:${t.text}`);

describe("tokenizeLine", () => {
    it("finds keywords, strings, numbers, and comments", () => {
        expect(kinds('const x = "a\\"b" + 42; // note')).toEqual([
            "keyword:const",
            "plain: x ",
            "punctuation:=",
            "plain: ",
            'string:"a\\"b"',
            "plain: ",
            "punctuation:+",
            "plain: ",
            "number:42",
            "punctuation:;",
            "plain: ",
            "comment:// note",
        ]);
    });

    it("reads Python and shell comments, but not # inside a word", () => {
        expect(kinds("def f(): # done").slice(-1)).toEqual(["comment:# done"]);
        expect(kinds("echo $HOME # x")).toContain("comment:# x");
        expect(kinds("a#b")).toEqual(["plain:a#b"]);
    });

    it("does not read digits inside names as numbers", () => {
        expect(kinds("item2")).toEqual(["plain:item2"]);
    });
});

describe("tokenize", () => {
    it("keeps a block comment open across lines and expands tabs", () => {
        const lines = tokenize("a /* one\ntwo */ b\n\tc", 2);
        expect(lines[0]?.at(-1)).toEqual({ text: "/* one", kind: "comment" });
        expect(lines[1]?.[0]).toEqual({ text: "two */", kind: "comment" });
        expect(lines[2]?.[0]?.text).toBe("  c");
    });
});

describe("layout", () => {
    it("places the box, the gutter, and the code", () => {
        const result = layout({
            lines: 3,
            textWidth: 300,
            fontSize: 16,
            padding: 32,
            lineNumbers: true,
            numberWidth: 10,
            frame: true,
        });
        expect(result.lineHeight).toBe(26);
        expect(result.titleBar).toBe(38);
        expect(result.box).toEqual({ x: 32, y: 32, width: 382, height: 164 });
        expect(result).toMatchObject({ width: 446, height: 228, codeX: 90, codeY: 94 });
    });
});

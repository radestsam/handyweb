import { describe, expect, it } from "vitest";
import { convertWidth, toFullWidth, toHalfWidth } from "./logic";

describe("toHalfWidth", () => {
    it("changes full-width letters, digits, and punctuation", () => {
        expect(toHalfWidth("ＨＡＮＤＹ　ｗｅｂ　２０２６！")).toBe("HANDY web 2026!");
        expect(toHalfWidth("（ａ＋ｂ）＝～")).toBe("(a+b)=~");
    });

    it("keeps other characters", () => {
        expect(toHalfWidth("سلام 日本語 abc")).toBe("سلام 日本語 abc");
        expect(toHalfWidth("")).toBe("");
    });
});

describe("toFullWidth", () => {
    it("changes ASCII and spaces", () => {
        expect(toFullWidth("Hi 42!")).toBe("Ｈｉ　４２！");
        expect(toFullWidth("~")).toBe("～");
    });

    it("keeps Persian text and line breaks", () => {
        expect(toFullWidth("سلام\nA")).toBe("سلام\nＡ");
    });

    it("round-trips printable ASCII", () => {
        let ascii = "";
        for (let c = 0x20; c <= 0x7e; c += 1) ascii += String.fromCharCode(c);
        expect(toHalfWidth(toFullWidth(ascii))).toBe(ascii);
    });
});

describe("convertWidth", () => {
    it("counts the changed characters", () => {
        expect(convertWidth("ａｂc", "half")).toEqual({ text: "abc", changed: 2 });
        expect(convertWidth("ab", "full").changed).toBe(2);
    });
});

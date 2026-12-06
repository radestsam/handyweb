import { describe, expect, it } from "vitest";
import { rot13, rot47, rotate } from "./logic";

describe("rot13", () => {
    it("rotates Latin letters and keeps the case", () => {
        expect(rot13("Hello, World!")).toBe("Uryyb, Jbeyq!");
        expect(rot13("abcxyz ABCXYZ")).toBe("nopklm NOPKLM");
    });

    it("is its own inverse", () => {
        const text = "The Quick Brown Fox 123";
        expect(rot13(rot13(text))).toBe(text);
    });

    it("keeps digits, Persian text, and emoji", () => {
        expect(rot13("سلام 2026 👋")).toBe("سلام 2026 👋");
        expect(rot13("")).toBe("");
    });
});

describe("rot47", () => {
    it("rotates printable ASCII", () => {
        expect(rot47("Hello, World!")).toBe("w6==@[ (@C=5P");
        expect(rot47("!~")).toBe("PO");
    });

    it("is its own inverse and keeps spaces and Persian text", () => {
        const text = "a-b c سلام {x}";
        expect(rot47(rot47(text))).toBe(text);
        expect(rot47("سلام")).toBe("سلام");
        expect(rot47(" \n\t")).toBe(" \n\t");
    });
});

describe("rotate", () => {
    it("picks the mode", () => {
        expect(rotate("abc", "rot13")).toBe("nop");
        expect(rotate("abc", "rot47")).toBe("234");
    });
});

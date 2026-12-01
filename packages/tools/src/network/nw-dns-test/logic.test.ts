import { describe, expect, it } from "vitest";
import { buildCommand, DEFAULT_OPTIONS } from "./logic";

describe("nw-dns-test", () => {
    it("builds the command of its check", () => {
        const built = buildCommand({ ...DEFAULT_OPTIONS, check: "dns", target: "example.com" });
        expect(built.issues).toEqual([]);
        expect(built.command).toBe("nw test dns example.com");
    });
});

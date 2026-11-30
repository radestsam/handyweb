import { describe, expect, it } from "vitest";
import { buildCommand, DEFAULT_OPTIONS } from "./logic";

describe("nw-tls-check", () => {
    it("builds the command of its check", () => {
        const built = buildCommand({ ...DEFAULT_OPTIONS, check: "tls", target: "example.com" });
        expect(built.issues).toEqual([]);
        expect(built.command).toBe("nw test tls example.com");
    });
});

import { describe, expect, it } from "vitest";
import { buildCommand, DEFAULT_OPTIONS } from "./logic";

describe("nw-diagnose", () => {
    it("builds the command of its check", () => {
        const built = buildCommand({
            ...DEFAULT_OPTIONS,
            check: "diagnose",
            target: "example.com",
        });
        expect(built.issues).toEqual([]);
        expect(built.command).toBe("nw diagnose example.com");
    });
});

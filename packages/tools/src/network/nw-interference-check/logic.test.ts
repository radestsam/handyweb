import { describe, expect, it } from "vitest";
import { buildCommand, DEFAULT_OPTIONS } from "./logic";

describe("nw-interference-check", () => {
    it("builds the command of its check", () => {
        const built = buildCommand({
            ...DEFAULT_OPTIONS,
            check: "interference",
            target: "example.com",
        });
        expect(built.issues).toEqual([]);
        expect(built.command).toBe("nw security interference example.com");
    });
});

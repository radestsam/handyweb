import { describe, expect, it } from "vitest";
import { buildCommand, DEFAULT_OPTIONS } from "./logic";

describe("nw-iran-check", () => {
    it("builds the command of its check", () => {
        const built = buildCommand({
            ...DEFAULT_OPTIONS,
            check: "doctor",
            resolvers: "1.1.1.1",
            region: "ir",
        });
        expect(built.issues).toEqual([]);
        expect(built.command).toBe("nw doctor --resolver 1.1.1.1 --region ir");
    });
});

import { describe, expect, it } from "vitest";
import { buildCommand, DEFAULT_OPTIONS } from "./logic";

describe("nw-network-show", () => {
    it("builds the command of its check", () => {
        const built = buildCommand({ ...DEFAULT_OPTIONS, check: "network" });
        expect(built.issues).toEqual([]);
        expect(built.command).toBe("nw network show");
    });
});

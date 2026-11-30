import { describe, expect, it } from "vitest";
import { LICENSES, licenseText, pickLicenses, spdxUrl } from "./logic";

const any = { shareChanges: "any", network: "any", patents: "any", attribution: "any" } as const;

describe("pickLicenses", () => {
    it("lists every license when nothing is asked", () => {
        expect(pickLicenses(any)).toHaveLength(LICENSES.length);
    });

    it("finds permissive licenses with a patent grant", () => {
        expect(
            pickLicenses({ ...any, shareChanges: "no", patents: "yes" }).map((l) => l.id),
        ).toEqual(["Apache-2.0"]);
    });

    it("finds the network copyleft license", () => {
        expect(
            pickLicenses({ ...any, shareChanges: "yes", network: "yes" }).map((l) => l.id),
        ).toEqual(["AGPL-3.0-or-later"]);
    });

    it("finds licenses without attribution", () => {
        expect(pickLicenses({ ...any, attribution: "no" }).map((l) => l.id)).toEqual(["Unlicense"]);
    });
});

describe("licenseText", () => {
    it("fills in the year and the holder", () => {
        const mit = licenseText("MIT", "2026", "Sara Ahmadi") as string;
        expect(mit.split("\n")[2]).toBe("Copyright (c) 2026 Sara Ahmadi");
        expect(licenseText("BSD-3-Clause", "2026", "X")).toContain("3. Neither the name");
        expect(licenseText("BSD-2-Clause", "2026", "X")).not.toContain("3. Neither");
        expect(licenseText("GPL-3.0-or-later", "2026", "X")).toBeNull();
    });

    it("links to SPDX", () => {
        expect(spdxUrl("MPL-2.0")).toBe("https://spdx.org/licenses/MPL-2.0.html");
    });
});

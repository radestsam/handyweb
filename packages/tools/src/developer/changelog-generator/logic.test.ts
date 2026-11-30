import { describe, expect, it } from "vitest";
import { buildChangelog, parseLog } from "./logic";

const log = `a1b2c3d feat(auth): add login with a code
e4f5a6b fix: keep the session after a reload
0a1b2c3 feat!: drop Node 18
* 9f8e7d6 chore: update dependencies
docs: explain the setup
Update the logo`;

describe("parseLog", () => {
    it("reads hashes, types, scopes, and breaking marks", () => {
        expect(parseLog(log)).toEqual([
            {
                hash: "a1b2c3d",
                type: "feat",
                scope: "auth",
                breaking: false,
                subject: "add login with a code",
            },
            {
                hash: "e4f5a6b",
                type: "fix",
                scope: "",
                breaking: false,
                subject: "keep the session after a reload",
            },
            { hash: "0a1b2c3", type: "feat", scope: "", breaking: true, subject: "drop Node 18" },
            {
                hash: "9f8e7d6",
                type: "chore",
                scope: "",
                breaking: false,
                subject: "update dependencies",
            },
            { hash: "", type: "docs", scope: "", breaking: false, subject: "explain the setup" },
            { hash: "", type: "other", scope: "", breaking: false, subject: "Update the logo" },
        ]);
    });
});

describe("buildChangelog", () => {
    it("writes a Keep a Changelog section without minor commits", () => {
        expect(
            buildChangelog({
                log,
                version: "2.0.0",
                date: "2026-11-30",
                style: "keep-a-changelog",
                all: false,
            }),
        ).toBe(
            `## [2.0.0] - 2026-11-30

### Added

- **auth:** add login with a code (a1b2c3d)
- **BREAKING:** drop Node 18 (0a1b2c3)

### Changed

- Update the logo

### Fixed

- keep the session after a reload (e4f5a6b)
`,
        );
    });

    it("writes Conventional Changelog headings and can list every commit", () => {
        const text = buildChangelog({
            log,
            version: "",
            date: "",
            style: "conventional",
            all: true,
        });
        expect(text.startsWith("## Unreleased\n\n### Features\n")).toBe(true);
        expect(text).toContain("### Documentation\n\n- explain the setup");
        expect(text).toContain("### Miscellaneous Chores\n\n- update dependencies (9f8e7d6)");
    });
});

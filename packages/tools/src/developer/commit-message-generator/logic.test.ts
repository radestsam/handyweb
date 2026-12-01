import { describe, expect, it } from "vitest";
import { buildMessage, checkMessage, gitCommand, wrapText, type CommitSpec } from "./logic";

const spec: CommitSpec = {
    type: "feat",
    scope: "auth",
    subject: "add login with a one-time code",
    body: "",
    breaking: false,
    breakingText: "",
    closes: "",
    wrap: true,
};

describe("buildMessage", () => {
    it("writes the header", () => {
        expect(buildMessage(spec)).toBe("feat(auth): add login with a one-time code");
        expect(buildMessage({ ...spec, scope: "" })).toBe("feat: add login with a one-time code");
    });

    it("adds a body, a breaking change, and issue footers", () => {
        expect(
            buildMessage({
                ...spec,
                breaking: true,
                body: "Users get a code by SMS.",
                breakingText: "the /login route needs a phone number",
                closes: "12, https://x.io/issues/7",
            }),
        ).toBe(
            "feat(auth)!: add login with a one-time code\n\nUsers get a code by SMS.\n\n" +
                "BREAKING CHANGE: the /login route needs a phone number\nCloses #12\nCloses https://x.io/issues/7",
        );
    });
});

describe("wrapText", () => {
    it("wraps at 72 columns and keeps paragraphs and list items", () => {
        const long = "word ".repeat(30).trim();
        const wrapped = wrapText(`${long}\n\n- ${long}`);
        for (const line of wrapped.split("\n")) expect([...line].length).toBeLessThanOrEqual(72);
        expect(wrapped).toContain("\n\n- word");
        expect(wrapped.split("\n\n")[1]?.split("\n")[1]?.startsWith("  word")).toBe(true);
    });

    it("leaves a long word on its own line", () => {
        expect(wrapText(`a ${"x".repeat(80)} b`)).toBe(`a\n${"x".repeat(80)}\nb`);
    });
});

describe("checkMessage", () => {
    it("finds common problems", () => {
        expect(checkMessage(spec)).toEqual([]);
        expect(checkMessage({ ...spec, subject: "Added the thing." })).toEqual([
            "subject-period",
            "subject-capital",
        ]);
        expect(checkMessage({ ...spec, subject: "x".repeat(70) })).toEqual(["subject-long"]);
        expect(checkMessage({ ...spec, subject: "" })).toContain("subject-empty");
        expect(checkMessage({ ...spec, scope: "a b" })).toEqual(["scope-space"]);
        expect(checkMessage({ ...spec, wrap: false, body: "y".repeat(80) })).toEqual([
            "body-long-line",
        ]);
    });
});

describe("gitCommand", () => {
    it("writes one -m for each paragraph, quoted for the shell", () => {
        expect(gitCommand("fix: it's done\n\nbody line")).toBe(
            "git commit -m 'fix: it'\\''s done' -m 'body line'",
        );
    });
});

import { describe, expect, it } from "vitest";
import { buildGitignore, findTemplates } from "./logic";
import { TEMPLATES } from "./templates";

describe("templates", () => {
    it("have unique ids and no repeated pattern inside one list", () => {
        const ids = TEMPLATES.map((t) => t.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const template of TEMPLATES) {
            expect(new Set(template.patterns).size).toBe(template.patterns.length);
        }
    });
});

describe("findTemplates", () => {
    it("matches the name or the id", () => {
        expect(findTemplates("node").map((t) => t.id)).toEqual(["node"]);
        expect(findTemplates("CODE").map((t) => t.id)).toEqual(["swift", "vscode"]);
        expect(findTemplates("")).toHaveLength(TEMPLATES.length);
    });
});

describe("buildGitignore", () => {
    it("joins sections in order and leaves out repeated patterns", () => {
        const text = buildGitignore(["node", "vite"], "");
        expect(text.startsWith("# Node.js\nnode_modules/\n")).toBe(true);
        expect(text).toContain("# Vite\ndist-ssr/\n*.local\n.vite/\n");
        expect(text.match(/^dist\/$/gm)).toHaveLength(1);
    });

    it("adds custom lines, keeps their comments, and drops an empty custom section", () => {
        expect(buildGitignore(["macos"], "# secrets\n*.pem\n.DS_Store\n")).toBe(
            "# macOS\n.DS_Store\n.AppleDouble\n.LSOverride\n._*\n.Spotlight-V100\n.Trashes\n\n# Custom\n# secrets\n*.pem\n",
        );
        expect(buildGitignore([], "\n  \n")).toBe("");
        expect(buildGitignore(["unknown"], "")).toBe("");
    });
});

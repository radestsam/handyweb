import { describe, expect, it } from "vitest";
import { buildDockerfile, buildDockerignore, DEFAULTS, splitCommand, STACKS } from "./logic";

describe("splitCommand", () => {
    it("splits like a shell", () => {
        expect(splitCommand(`node "my server.js" --port 3000 ''`)).toEqual([
            "node",
            "my server.js",
            "--port",
            "3000",
            "",
        ]);
    });
});

describe("buildDockerfile", () => {
    it("writes a two-stage Node image with a non-root user and exec-form CMD", () => {
        const file = buildDockerfile({ stack: "node", ...DEFAULTS.node, build: "npm run build" });
        expect(file).toContain("FROM node:22-alpine AS build");
        expect(file).toContain("RUN npm run build\nRUN npm prune --omit=dev");
        expect(file).toContain('USER node\nEXPOSE 3000\nCMD ["node", "server.js"]');
    });

    it("writes Python, Go, and static images", () => {
        expect(buildDockerfile({ stack: "python", ...DEFAULTS.python })).toContain(
            'CMD ["gunicorn", "-b", "0.0.0.0:8000", "app:app"]',
        );
        const go = buildDockerfile({ stack: "go", ...DEFAULTS.go, version: "" });
        expect(go).toContain("FROM golang:1.24-alpine AS build");
        expect(go).toContain("FROM gcr.io/distroless/static-debian12:nonroot");
        const site = buildDockerfile({ stack: "static", ...DEFAULTS.static, output: "/build/" });
        expect(site).toContain("COPY --from=build /app/build /usr/share/nginx/html\nEXPOSE 80");
    });

    it("leaves out EXPOSE for a port that is not a number", () => {
        expect(buildDockerfile({ stack: "python", ...DEFAULTS.python, port: "" })).not.toContain(
            "EXPOSE",
        );
    });

    it("starts every Dockerfile with the syntax line", () => {
        for (const stack of STACKS) {
            expect(
                buildDockerfile({ stack, ...DEFAULTS[stack] }).startsWith(
                    "# syntax=docker/dockerfile:1\n",
                ),
            ).toBe(true);
        }
    });
});

describe("buildDockerignore", () => {
    it("keeps secrets and dependencies out of the image", () => {
        const text = buildDockerignore("node");
        expect(text).toContain(".env\n");
        expect(text).toContain("!.env.example");
        expect(text).toContain("node_modules");
    });
});

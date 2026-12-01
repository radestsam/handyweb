/*
 * Writes a Dockerfile and a .dockerignore for common stacks, with good
 * defaults: a multi-stage build where it helps, a pinned base image tag, a
 * non-root user, and CMD in exec form so signals reach the program.
 */

export type Stack = "node" | "python" | "go" | "static";

export const STACKS: readonly Stack[] = ["node", "python", "go", "static"];

export interface DockerSpec {
    stack: Stack;
    /** The base image tag, for example 22 for node:22-alpine. */
    version: string;
    port: string;
    /** The command that starts the app, as you type it in a shell. */
    start: string;
    /** The build command, for stacks that have one. Empty to skip. */
    build: string;
    /** The folder that the build writes (static sites). */
    output: string;
}

export const DEFAULTS: Record<Stack, Omit<DockerSpec, "stack">> = {
    node: { version: "22", port: "3000", start: "node server.js", build: "", output: "" },
    python: {
        version: "3.13",
        port: "8000",
        start: "gunicorn -b 0.0.0.0:8000 app:app",
        build: "",
        output: "",
    },
    go: { version: "1.24", port: "8080", start: "", build: "", output: "" },
    static: { version: "22", port: "80", start: "", build: "npm run build", output: "dist" },
};

/** Splits a command like a shell would, for the exec form of CMD. */
export function splitCommand(command: string): string[] {
    const words: string[] = [];
    let word = "";
    let quote = "";
    let started = false;
    for (const char of command.trim()) {
        if (quote) {
            if (char === quote) quote = "";
            else word += char;
        } else if (char === '"' || char === "'") {
            quote = char;
            started = true;
        } else if (/\s/.test(char)) {
            if (started) words.push(word);
            word = "";
            started = false;
        } else {
            word += char;
            started = true;
        }
    }
    if (started) words.push(word);
    return words;
}

function execForm(command: string): string {
    return JSON.stringify(splitCommand(command)).replace(/","/g, '", "');
}

function port(spec: DockerSpec): string {
    return /^\d{1,5}$/.test(spec.port.trim()) ? `\nEXPOSE ${spec.port.trim()}` : "";
}

export function buildDockerfile(spec: DockerSpec): string {
    const version = spec.version.trim() || DEFAULTS[spec.stack].version;
    switch (spec.stack) {
        case "node": {
            const build = spec.build.trim() ? `\nRUN ${spec.build.trim()}` : "";
            return `# syntax=docker/dockerfile:1
FROM node:${version}-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .${build}
RUN npm prune --omit=dev

FROM node:${version}-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=build --chown=node:node /app ./
USER node${port(spec)}
CMD ${execForm(spec.start || "npm start")}
`;
        }
        case "python":
            return `# syntax=docker/dockerfile:1
FROM python:${version}-slim
ENV PYTHONDONTWRITEBYTECODE=1 \\
    PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
RUN useradd --create-home --uid 10001 app
USER app${port(spec)}
CMD ${execForm(spec.start || "python main.py")}
`;
        case "go":
            return `# syntax=docker/dockerfile:1
FROM golang:${version}-alpine AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/app .

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /out/app /app
USER nonroot:nonroot${port(spec)}
ENTRYPOINT ["/app"]
`;
        case "static": {
            const output = spec.output.trim().replace(/^\/+|\/+$/g, "") || "dist";
            return `# syntax=docker/dockerfile:1
FROM node:${version}-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN ${spec.build.trim() || "npm run build"}

FROM nginx:alpine
COPY --from=build /app/${output} /usr/share/nginx/html${port(spec)}
`;
        }
    }
}

export function buildDockerignore(stack: Stack): string {
    const common = [
        ".git",
        ".gitignore",
        ".env",
        ".env.*",
        "!.env.example",
        "Dockerfile",
        ".dockerignore",
        "*.log",
    ];
    const extra: Record<Stack, string[]> = {
        node: ["node_modules", "npm-debug.log*", "coverage"],
        python: ["__pycache__", "*.py[cod]", ".venv", "venv", ".pytest_cache"],
        go: ["bin", "*.test", "vendor"],
        static: ["node_modules", "dist", "build", "coverage"],
    };
    return `${[...common, ...extra[stack]].join("\n")}\n`;
}

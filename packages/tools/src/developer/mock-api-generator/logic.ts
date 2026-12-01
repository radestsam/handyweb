import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Writes the config of a mock API from a list of routes. The tool runs no
 * server: it writes files for tools that do, such as MSW (Mock Service
 * Worker) in the browser or in tests, and json-server on a laptop.
 */

export const METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE"] as const;
export type Method = (typeof METHODS)[number];

export interface Route {
    method: Method;
    path: string;
    status: number;
    /** Milliseconds to wait before the answer. */
    delay: number;
    /** The JSON body of the answer, or "". */
    body: string;
}

export type Target = "msw" | "json-server";

function fail(fa: string, en: string, detail: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

function parseBody(route: Route): unknown {
    if (route.body.trim() === "") return undefined;
    try {
        return JSON.parse(route.body);
    } catch {
        throw fail(
            `بدنه ${route.method} ${route.path} JSON معتبر نیست.`,
            `The body of ${route.method} ${route.path} is not valid JSON.`,
            "body",
        );
    }
}

function cleanPath(path: string): string {
    const trimmed = path.trim();
    return trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
}

function indent(text: string, spaces: number): string {
    return text.replace(/\n/g, `\n${" ".repeat(spaces)}`);
}

/** MSW 2 handlers. Path parameters such as /users/:id work as they are. */
export function toMsw(routes: readonly Route[]): string {
    const handlers = routes
        .filter((route) => route.path.trim() !== "")
        .map((route) => {
            const body = parseBody(route);
            const path = JSON.stringify(cleanPath(route.path));
            const lines: string[] = [];
            if (route.delay > 0) lines.push(`await delay(${Math.round(route.delay)});`);
            if (body === undefined) {
                lines.push(`return new HttpResponse(null, { status: ${route.status} });`);
            } else {
                lines.push(
                    `return HttpResponse.json(${indent(JSON.stringify(body, null, 4), 8)}, { status: ${route.status} });`,
                );
            }
            const fn = route.delay > 0 ? "async () =>" : "() =>";
            return `    http.${route.method.toLowerCase()}(${path}, ${fn} {\n        ${lines.join("\n        ")}\n    }),`;
        });
    const uses = routes.some((route) => route.delay > 0)
        ? "delay, http, HttpResponse"
        : "http, HttpResponse";
    return `import { ${uses} } from "msw";\n\nexport const handlers = [\n${handlers.join("\n")}\n];\n`;
}

/**
 * A db.json for json-server. Each GET route without parameters gives one
 * resource, named after the first part of its path: GET /users gives "users".
 */
export function toJsonServer(routes: readonly Route[]): string {
    const db: Record<string, unknown> = {};
    for (const route of routes) {
        if (route.method !== "GET") continue;
        const path = cleanPath(route.path);
        if (path.includes(":") || path.includes("{")) continue;
        const name = path.split("/").filter(Boolean)[0];
        if (!name) continue;
        const body = parseBody(route);
        if (body !== undefined) db[name] = body;
    }
    if (Object.keys(db).length === 0) {
        throw fail(
            "برای json-server دست‌کم یک مسیر GET بی‌پارامتر با بدنه لازم است، مانند GET /users.",
            "json-server needs at least one GET route without parameters and with a body, such as GET /users.",
            "no resource",
        );
    }
    return `${JSON.stringify(db, null, 2)}\n`;
}

export function writeConfig(routes: readonly Route[], target: Target): string {
    return target === "msw" ? toMsw(routes) : toJsonServer(routes);
}

import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { toJsonServer, toMsw, type Route } from "./logic";

const routes: Route[] = [
    { method: "GET", path: "/users", status: 200, delay: 0, body: '[{"id":1,"name":"Sara"}]' },
    { method: "GET", path: "users/:id", status: 200, delay: 300, body: '{"id":1}' },
    { method: "DELETE", path: "/users/:id", status: 204, delay: 0, body: "" },
];

describe("toMsw", () => {
    it("writes MSW 2 handlers", () => {
        expect(toMsw(routes)).toBe(`import { delay, http, HttpResponse } from "msw";

export const handlers = [
    http.get("/users", () => {
        return HttpResponse.json([
            {
                "id": 1,
                "name": "Sara"
            }
        ], { status: 200 });
    }),
    http.get("/users/:id", async () => {
        await delay(300);
        return HttpResponse.json({
            "id": 1
        }, { status: 200 });
    }),
    http.delete("/users/:id", () => {
        return new HttpResponse(null, { status: 204 });
    }),
];
`);
    });

    it("leaves out delay when no route waits, and rejects a bad body", () => {
        expect(toMsw([routes[0]!]).startsWith('import { http, HttpResponse } from "msw";')).toBe(
            true,
        );
        expect(() => toMsw([{ ...routes[0]!, body: "{" }])).toThrow(ToolFailure);
    });
});

describe("toJsonServer", () => {
    it("writes one resource for each plain GET route", () => {
        expect(JSON.parse(toJsonServer(routes))).toEqual({ users: [{ id: 1, name: "Sara" }] });
    });

    it("needs at least one resource", () => {
        expect(() => toJsonServer([routes[2]!])).toThrow(ToolFailure);
    });
});

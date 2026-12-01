import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { basicAuthHeader, readBasicAuth } from "./basic-auth";

describe("basicAuthHeader", () => {
    it("matches the RFC 7617 example and encodes UTF-8", () => {
        expect(basicAuthHeader("Aladdin", "open sesame")).toBe(
            "Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==",
        );
        expect(basicAuthHeader("test", "123£")).toBe("Basic dGVzdDoxMjPCow==");
    });

    it("rejects a colon in the user name", () => {
        expect(() => basicAuthHeader("a:b", "c")).toThrow(ToolFailure);
    });
});

describe("readBasicAuth", () => {
    it("reads a full header, the value, or the token alone", () => {
        const expected = { user: "Aladdin", password: "open sesame" };
        expect(readBasicAuth("Authorization: Basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==")).toEqual(
            expected,
        );
        expect(readBasicAuth("basic QWxhZGRpbjpvcGVuIHNlc2FtZQ==")).toEqual(expected);
        expect(readBasicAuth("QWxhZGRpbjpvcGVuIHNlc2FtZQ==")).toEqual(expected);
        expect(readBasicAuth(basicAuthHeader("سارا", "a:b"))).toEqual({
            user: "سارا",
            password: "a:b",
        });
    });

    it("rejects a value without a colon", () => {
        expect(() => readBasicAuth("Basic YWJj")).toThrow(ToolFailure);
    });
});

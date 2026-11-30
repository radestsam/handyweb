import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { decodeJwt } from "./logic";
import { base64url, signJwt, weakSecret, type Algorithm } from "./sign";

function fromBase64url(text: string): Uint8Array<ArrayBuffer> {
    const binary = atob(text.replace(/-/g, "+").replace(/_/g, "/"));
    return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function pem(key: CryptoKey): Promise<string> {
    const der = new Uint8Array(await crypto.subtle.exportKey("pkcs8", key));
    const body = btoa(String.fromCharCode(...der)).replace(/(.{64})/g, "$1\n");
    return `-----BEGIN PRIVATE KEY-----\n${body}\n-----END PRIVATE KEY-----`;
}

const payload = '{"sub":"1","name":"سارا"}';

describe("signJwt", () => {
    it("makes the RFC 7515 style HS256 token, which the decoder reads", async () => {
        const token = await signJwt({ alg: "HS256", payload, key: "a".repeat(32), header: "" });
        const decoded = decodeJwt(token);
        expect(JSON.parse(decoded.headerText)).toEqual({ alg: "HS256", typ: "JWT" });
        expect(JSON.parse(decoded.payloadText)).toEqual({ sub: "1", name: "سارا" });
        const key = await crypto.subtle.importKey(
            "raw",
            new TextEncoder().encode("a".repeat(32)),
            { name: "HMAC", hash: "SHA-256" },
            false,
            ["verify"],
        );
        const [h, p, s] = token.split(".") as [string, string, string];
        expect(
            await crypto.subtle.verify(
                "HMAC",
                key,
                fromBase64url(s),
                new TextEncoder().encode(`${h}.${p}`),
            ),
        ).toBe(true);
    });

    const cases: Array<
        [
            Algorithm,
            RsaHashedKeyGenParams | EcKeyGenParams,
            AlgorithmIdentifier | RsaPssParams | EcdsaParams,
        ]
    > = [
        [
            "RS256",
            {
                name: "RSASSA-PKCS1-v1_5",
                modulusLength: 2048,
                publicExponent: new Uint8Array([1, 0, 1]),
                hash: "SHA-256",
            },
            "RSASSA-PKCS1-v1_5",
        ],
        [
            "PS384",
            {
                name: "RSA-PSS",
                modulusLength: 2048,
                publicExponent: new Uint8Array([1, 0, 1]),
                hash: "SHA-384",
            },
            { name: "RSA-PSS", saltLength: 48 },
        ],
        ["ES256", { name: "ECDSA", namedCurve: "P-256" }, { name: "ECDSA", hash: "SHA-256" }],
        ["ES512", { name: "ECDSA", namedCurve: "P-521" }, { name: "ECDSA", hash: "SHA-512" }],
    ];

    it.each(cases)(
        "signs %s with a PEM key, and the public key verifies it",
        async (alg, generate, verify) => {
            const pair = (await crypto.subtle.generateKey(generate, true, [
                "sign",
                "verify",
            ])) as CryptoKeyPair;
            const token = await signJwt({
                alg,
                payload,
                key: await pem(pair.privateKey),
                header: '{"kid":"k1"}',
            });
            const [h, p, s] = token.split(".") as [string, string, string];
            expect(JSON.parse(new TextDecoder().decode(fromBase64url(h)))).toEqual({
                kid: "k1",
                alg,
                typ: "JWT",
            });
            expect(
                await crypto.subtle.verify(
                    verify,
                    pair.publicKey,
                    fromBase64url(s),
                    new TextEncoder().encode(`${h}.${p}`),
                ),
            ).toBe(true);
        },
        30_000,
    );

    it("rejects bad payloads, bad keys, and the wrong key type", async () => {
        await expect(
            signJwt({ alg: "HS256", payload: "[1]", key: "k", header: "" }),
        ).rejects.toThrow(ToolFailure);
        await expect(signJwt({ alg: "HS256", payload: "{", key: "k", header: "" })).rejects.toThrow(
            ToolFailure,
        );
        await expect(signJwt({ alg: "HS256", payload: "{}", key: "", header: "" })).rejects.toThrow(
            ToolFailure,
        );
        await expect(
            signJwt({ alg: "RS256", payload: "{}", key: "not a key", header: "" }),
        ).rejects.toThrow(ToolFailure);
        await expect(
            signJwt({
                alg: "RS256",
                payload: "{}",
                key: "-----BEGIN RSA PRIVATE KEY-----\nAA==\n-----END RSA PRIVATE KEY-----",
                header: "",
            }),
        ).rejects.toThrow(/PKCS #8/);
        const ec = (await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, [
            "sign",
        ])) as CryptoKeyPair;
        await expect(
            signJwt({ alg: "RS256", payload: "{}", key: await pem(ec.privateKey), header: "" }),
        ).rejects.toThrow(ToolFailure);
    });
});

describe("helpers", () => {
    it("encode Base64url and find weak secrets", () => {
        expect(base64url(new Uint8Array([251, 255]))).toBe("-_8");
        expect(weakSecret("HS256", "short")).toBe(true);
        expect(weakSecret("HS256", "x".repeat(32))).toBe(false);
        expect(weakSecret("HS512", "x".repeat(32))).toBe(true);
        expect(weakSecret("RS256", "")).toBe(false);
    });
});

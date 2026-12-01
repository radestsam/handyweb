import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Makes and signs a JWT (a JWS in compact form) with Web Crypto. HMAC keys
 * are the secret text; RSA and EC keys are PKCS #8 private keys in PEM. The
 * key never leaves the browser, and nothing is stored.
 */

export const ALGORITHMS = [
    "HS256",
    "HS384",
    "HS512",
    "RS256",
    "RS384",
    "RS512",
    "PS256",
    "PS384",
    "PS512",
    "ES256",
    "ES384",
    "ES512",
] as const;

export type Algorithm = (typeof ALGORITHMS)[number];

const HASH: Record<string, string> = { "256": "SHA-256", "384": "SHA-384", "512": "SHA-512" };
const CURVE: Record<string, string> = { "256": "P-256", "384": "P-384", "512": "P-521" };

function fail(fa: string, en: string, detail: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

export function base64url(bytes: Uint8Array): string {
    let binary = "";
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function pemToDer(pem: string): Uint8Array {
    const match = /-----BEGIN ([A-Z ]+)-----([\s\S]+?)-----END \1-----/.exec(pem);
    if (!match) {
        throw fail(
            "کلید باید یک کلید خصوصی PEM باشد (-----BEGIN PRIVATE KEY-----).",
            "The key must be a PEM private key (-----BEGIN PRIVATE KEY-----).",
            "pem",
        );
    }
    if (match[1] !== "PRIVATE KEY") {
        throw fail(
            `کلید ${match[1]} پشتیبانی نمی‌شود. کلید را به PKCS #8 تبدیل کنید: openssl pkcs8 -topk8 -nocrypt -in key.pem`,
            `A ${match[1]} is not supported. Convert the key to PKCS #8: openssl pkcs8 -topk8 -nocrypt -in key.pem`,
            "pem type",
        );
    }
    try {
        const binary = atob((match[2] as string).replace(/\s+/g, ""));
        return Uint8Array.from(binary, (char) => char.charCodeAt(0));
    } catch {
        throw fail(
            "متن Base64 کلید خراب است.",
            "The Base64 text of the key is damaged.",
            "pem base64",
        );
    }
}

async function importKey(
    alg: Algorithm,
    key: string,
): Promise<{ key: CryptoKey; params: AlgorithmIdentifier | RsaPssParams | EcdsaParams }> {
    const bits = alg.slice(2);
    const hash = HASH[bits] as string;
    const family = alg.slice(0, 2);
    if (family === "HS") {
        const secret = new TextEncoder().encode(key);
        if (secret.length === 0) throw fail("کلید خالی است.", "The key is empty.", "empty key");
        const cryptoKey = await crypto.subtle.importKey(
            "raw",
            secret,
            { name: "HMAC", hash },
            false,
            ["sign"],
        );
        return { key: cryptoKey, params: "HMAC" };
    }
    const der = pemToDer(key);
    const algorithm =
        family === "RS"
            ? { name: "RSASSA-PKCS1-v1_5", hash }
            : family === "PS"
              ? { name: "RSA-PSS", hash }
              : { name: "ECDSA", namedCurve: CURVE[bits] as string };
    let cryptoKey: CryptoKey;
    try {
        cryptoKey = await crypto.subtle.importKey("pkcs8", der as BufferSource, algorithm, false, [
            "sign",
        ]);
    } catch {
        throw fail(`این کلید برای ${alg} مناسب نیست.`, `This key does not fit ${alg}.`, "import");
    }
    const params =
        family === "RS"
            ? "RSASSA-PKCS1-v1_5"
            : family === "PS"
              ? { name: "RSA-PSS", saltLength: Number(bits) / 8 }
              : { name: "ECDSA", hash };
    return { key: cryptoKey, params };
}

export interface SignInput {
    alg: Algorithm;
    /** The payload as JSON text. */
    payload: string;
    key: string;
    /** Extra header fields as JSON text, for example {"kid": "1"}. */
    header: string;
}

function parseObject(text: string, fa: string, en: string): Record<string, unknown> {
    let value: unknown;
    try {
        value = JSON.parse(text);
    } catch {
        throw fail(`${fa} JSON معتبر نیست.`, `The ${en} is not valid JSON.`, "json");
    }
    if (value === null || typeof value !== "object" || Array.isArray(value)) {
        throw fail(`${fa} باید یک شیء JSON باشد.`, `The ${en} must be a JSON object.`, "object");
    }
    return value as Record<string, unknown>;
}

export async function signJwt(input: SignInput): Promise<string> {
    const extra = input.header.trim() === "" ? {} : parseObject(input.header, "سربرگ", "header");
    const header = { ...extra, alg: input.alg, typ: (extra["typ"] as string | undefined) ?? "JWT" };
    const payload = parseObject(input.payload, "بدنه", "payload");
    const encoder = new TextEncoder();
    const signingInput = `${base64url(encoder.encode(JSON.stringify(header)))}.${base64url(encoder.encode(JSON.stringify(payload)))}`;
    const { key, params } = await importKey(input.alg, input.key);
    const signature = await crypto.subtle.sign(params, key, encoder.encode(signingInput));
    return `${signingInput}.${base64url(new Uint8Array(signature))}`;
}

/** RFC 7518 asks for an HMAC key at least as long as the hash. */
export function weakSecret(alg: Algorithm, key: string): boolean {
    return alg.startsWith("HS") && new TextEncoder().encode(key).length < Number(alg.slice(2)) / 8;
}

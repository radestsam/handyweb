/*
 * Builds a curl command from the parts of a request. Every value is quoted
 * for a POSIX shell (bash, zsh), so spaces, quotes, and Persian text stay
 * one word.
 */

export type BodyKind = "none" | "json" | "form" | "multipart" | "raw";
export type AuthKind = "none" | "basic" | "bearer";

export interface Pair {
    name: string;
    value: string;
}

export interface CurlSpec {
    method: string;
    url: string;
    query: Pair[];
    headers: Pair[];
    bodyKind: BodyKind;
    /** The body text for json and raw. */
    body: string;
    /** The fields for form and multipart. */
    fields: Pair[];
    auth: AuthKind;
    user: string;
    password: string;
    token: string;
    follow: boolean;
    insecure: boolean;
    silent: boolean;
    include: boolean;
    compressed: boolean;
    /** One option on each line, joined with " \". */
    multiline: boolean;
}

/** Quotes one word for a POSIX shell. Plain words stay as they are. */
export function shellQuote(value: string): string {
    if (value !== "" && /^[A-Za-z0-9_@%+=:,./-]+$/.test(value)) return value;
    return `'${value.replace(/'/g, `'\\''`)}'`;
}

export function withQuery(url: string, query: readonly Pair[]): string {
    const pairs = query.filter((pair) => pair.name !== "");
    if (pairs.length === 0) return url;
    const encoded = pairs
        .map((pair) => `${encodeURIComponent(pair.name)}=${encodeURIComponent(pair.value)}`)
        .join("&");
    const hash = url.indexOf("#");
    const base = hash < 0 ? url : url.slice(0, hash);
    const fragment = hash < 0 ? "" : url.slice(hash);
    return `${base}${base.includes("?") ? "&" : "?"}${encoded}${fragment}`;
}

export function buildCurl(spec: CurlSpec): string {
    const method = spec.method.toUpperCase();
    const hasBody = spec.bodyKind !== "none";
    const defaultMethod = hasBody ? "POST" : "GET";
    // The first line holds curl, the method, and the URL.
    const first = ["curl"];
    if (method === "HEAD") first.push("-I");
    else if (method !== defaultMethod) first.push("-X", method);
    first.push(shellQuote(withQuery(spec.url.trim(), spec.query)));
    const parts: string[][] = [first];

    const headers = spec.headers.filter((header) => header.name.trim() !== "");
    const hasHeader = (name: string) =>
        headers.some((header) => header.name.trim().toLowerCase() === name.toLowerCase());
    for (const header of headers) {
        parts.push(["-H", shellQuote(`${header.name.trim()}: ${header.value}`)]);
    }
    if (spec.auth === "basic") parts.push(["-u", shellQuote(`${spec.user}:${spec.password}`)]);
    if (spec.auth === "bearer" && !hasHeader("Authorization")) {
        parts.push(["-H", shellQuote(`Authorization: Bearer ${spec.token}`)]);
    }

    switch (spec.bodyKind) {
        case "json":
            if (!hasHeader("Content-Type"))
                parts.push(["-H", shellQuote("Content-Type: application/json")]);
            parts.push(["--data-raw", shellQuote(spec.body)]);
            break;
        case "raw":
            parts.push(["--data-raw", shellQuote(spec.body)]);
            break;
        case "form":
            for (const field of spec.fields.filter((f) => f.name !== "")) {
                parts.push(["--data-urlencode", shellQuote(`${field.name}=${field.value}`)]);
            }
            break;
        case "multipart":
            // --form-string sends the value as it is: curl reads @ and < in -F as file names.
            for (const field of spec.fields.filter((f) => f.name !== "")) {
                parts.push(["--form-string", shellQuote(`${field.name}=${field.value}`)]);
            }
            break;
    }

    const flags: string[] = [];
    if (spec.follow) flags.push("-L");
    if (spec.insecure) flags.push("-k");
    if (spec.silent) flags.push("-s");
    if (spec.include) flags.push("-i");
    if (spec.compressed) flags.push("--compressed");
    if (flags.length) parts.push(flags);

    const words = parts.map((part) => part.join(" "));
    return spec.multiline ? words.join(" \\\n  ") : words.join(" ");
}

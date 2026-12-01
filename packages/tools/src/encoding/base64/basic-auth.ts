import { ToolFailure } from "@handyweb/core/runtime";
import { decodeBase64, encodeBase64 } from "./logic";

/*
 * HTTP Basic authentication (RFC 7617): "user:password" in UTF-8, as
 * Base64, after the word "Basic". It is an encoding, not encryption: anyone
 * who sees the header can read the password.
 */

export function basicAuthHeader(user: string, password: string): string {
    if (user.includes(":")) {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "نام کاربری نباید : داشته باشد (RFC 7617).",
                en: "The user name must not hold a colon (RFC 7617).",
            },
            "colon",
        );
    }
    return `Basic ${encodeBase64(`${user}:${password}`)}`;
}

/** Reads "Authorization: Basic …", "Basic …", or the Base64 part alone. */
export function readBasicAuth(header: string): { user: string; password: string } {
    const token = header
        .trim()
        .replace(/^authorization\s*:\s*/i, "")
        .replace(/^basic\s+/i, "")
        .trim();
    const text = decodeBase64(token);
    const colon = text.indexOf(":");
    if (colon < 0) {
        throw new ToolFailure(
            "invalid-input",
            {
                fa: "این مقدار شکل user:password را ندارد.",
                en: "This value does not have the form user:password.",
            },
            "no colon",
        );
    }
    return { user: text.slice(0, colon), password: text.slice(colon + 1) };
}

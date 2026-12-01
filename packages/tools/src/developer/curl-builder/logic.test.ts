import { describe, expect, it } from "vitest";
import { buildCurl, shellQuote, withQuery, type CurlSpec } from "./logic";

const base: CurlSpec = {
    method: "GET",
    url: "https://api.example.com/users",
    query: [],
    headers: [],
    bodyKind: "none",
    body: "",
    fields: [],
    auth: "none",
    user: "",
    password: "",
    token: "",
    follow: false,
    insecure: false,
    silent: false,
    include: false,
    compressed: false,
    multiline: false,
};

describe("shellQuote", () => {
    it("quotes only where needed", () => {
        expect(shellQuote("https://x.io/a?b=1")).toBe("'https://x.io/a?b=1'");
        expect(shellQuote("plain-word_1.txt")).toBe("plain-word_1.txt");
        expect(shellQuote("it's")).toBe("'it'\\''s'");
        expect(shellQuote("")).toBe("''");
        expect(shellQuote("$HOME")).toBe("'$HOME'");
        expect(shellQuote("سلام")).toBe("'سلام'");
    });
});

describe("withQuery", () => {
    it("adds encoded pairs before the fragment", () => {
        expect(withQuery("https://x.io/s#top", [{ name: "q", value: "a b" }])).toBe(
            "https://x.io/s?q=a%20b#top",
        );
        expect(
            withQuery("https://x.io/s?a=1", [
                { name: "b", value: "2" },
                { name: "", value: "x" },
            ]),
        ).toBe("https://x.io/s?a=1&b=2");
    });
});

describe("buildCurl", () => {
    it("writes a plain GET", () => {
        expect(buildCurl(base)).toBe("curl https://api.example.com/users");
    });

    it("writes a JSON POST with headers, bearer auth, and flags on many lines", () => {
        expect(
            buildCurl({
                ...base,
                method: "POST",
                headers: [{ name: "Accept", value: "application/json" }],
                bodyKind: "json",
                body: '{"name":"Sara\'s"}',
                auth: "bearer",
                token: "abc",
                follow: true,
                silent: true,
                multiline: true,
            }),
        ).toBe(`curl https://api.example.com/users \\
  -H 'Accept: application/json' \\
  -H 'Authorization: Bearer abc' \\
  -H 'Content-Type: application/json' \\
  --data-raw '{"name":"Sara'\\''s"}' \\
  -L -s`);
    });

    it("writes -X only when the method is not the default", () => {
        expect(buildCurl({ ...base, method: "DELETE" })).toBe(
            "curl -X DELETE https://api.example.com/users",
        );
        expect(buildCurl({ ...base, method: "PUT", bodyKind: "raw", body: "x" })).toBe(
            "curl -X PUT https://api.example.com/users --data-raw x",
        );
        expect(buildCurl({ ...base, method: "HEAD" })).toBe(
            "curl -I https://api.example.com/users",
        );
    });

    it("writes form and multipart fields, and basic auth", () => {
        const fields = [
            { name: "q", value: "سلام دنیا" },
            { name: "file", value: "@/etc/passwd" },
        ];
        expect(buildCurl({ ...base, method: "POST", bodyKind: "form", fields })).toBe(
            "curl https://api.example.com/users --data-urlencode 'q=سلام دنیا' --data-urlencode file=@/etc/passwd",
        );
        expect(
            buildCurl({
                ...base,
                method: "POST",
                bodyKind: "multipart",
                fields,
                auth: "basic",
                user: "me",
                password: "p w",
            }),
        ).toBe(
            "curl https://api.example.com/users -u 'me:p w' --form-string 'q=سلام دنیا' --form-string file=@/etc/passwd",
        );
    });
});

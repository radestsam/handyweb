import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { convertCurl, parseCurl, tokenize } from "./logic";

describe("tokenize", () => {
    it("splits like a shell", () => {
        expect(tokenize(`curl 'a b' "c \\"d\\"" e\\ f \\\n  g $'h\\ni'`)).toEqual([
            "curl",
            "a b",
            'c "d"',
            "e f",
            "g",
            "h\ni",
        ]);
    });

    it("rejects an open quote", () => {
        expect(() => tokenize("curl 'x")).toThrow(ToolFailure);
        expect(() => tokenize('curl "x')).toThrow(ToolFailure);
    });
});

describe("parseCurl", () => {
    it("reads a JSON POST copied from a browser", () => {
        const request = parseCurl(`curl 'https://api.example.com/users' \\
  -H 'content-type: application/json' \\
  -H 'authorization: Bearer abc' \\
  --data-raw '{"name":"Sara","admin":true}' \\
  --compressed`);
        expect(request).toMatchObject({
            method: "POST",
            url: "https://api.example.com/users",
            headers: [
                ["content-type", "application/json"],
                ["authorization", "Bearer abc"],
            ],
            body: { kind: "json", text: '{"name":"Sara","admin":true}' },
            ignored: [],
        });
    });

    it("uses form encoding for -d without a content type, and joins data", () => {
        const request = parseCurl("curl -d a=1 -d b=2 example.com/x");
        expect(request.url).toBe("http://example.com/x");
        expect(request.body).toEqual({ kind: "raw", text: "a=1&b=2" });
        expect(request.headers).toEqual([["Content-Type", "application/x-www-form-urlencoded"]]);
    });

    it("moves data to the query with -G and encodes --data-urlencode", () => {
        const request = parseCurl("curl -G https://x.io/s --data-urlencode 'q=سلام دنیا' -d n=1");
        expect(request.method).toBe("GET");
        expect(request.url).toBe(
            "https://x.io/s?q=%D8%B3%D9%84%D8%A7%D9%85%20%D8%AF%D9%86%DB%8C%D8%A7&n=1",
        );
        expect(request.body).toEqual({ kind: "none" });
    });

    it("reads --json, -u, -A, -b, short options with values, and combined flags", () => {
        const request = parseCurl(
            `curl -sSL -XPUT --json '{"a":1}' -u me:secret -A agent -b 'sid=1' --url=https://x.io`,
        );
        expect(request).toMatchObject({
            method: "PUT",
            url: "https://x.io",
            auth: { user: "me", password: "secret" },
            body: { kind: "json" },
            ignored: ["-L"],
        });
        expect(request.headers).toEqual([
            ["User-Agent", "agent"],
            ["Cookie", "sid=1"],
            ["Content-Type", "application/json"],
            ["Accept", "application/json"],
        ]);
    });

    it("reads multipart forms with files", () => {
        const request = parseCurl(
            "curl -F name=Sara -F 'photo=@me.jpg;type=image/jpeg' https://x.io",
        );
        expect(request.body).toEqual({
            kind: "form",
            fields: [
                { name: "name", value: "Sara", file: false },
                { name: "photo", value: "me.jpg", file: true },
            ],
        });
        expect(request.files).toEqual(["me.jpg"]);
        expect(request.method).toBe("POST");
    });

    it("uses HEAD for -I and lists ignored options", () => {
        const request = parseCurl("curl -I -k --max-time 5 https://x.io");
        expect(request.method).toBe("HEAD");
        expect(request.ignored).toEqual(["-k", "--max-time 5"]);
    });

    it("rejects other commands and a missing URL", () => {
        expect(() => parseCurl("wget https://x.io")).toThrow(ToolFailure);
        expect(() => parseCurl("curl -X POST")).toThrow(ToolFailure);
        expect(() => parseCurl("curl -H")).toThrow(ToolFailure);
    });
});

describe("convertCurl", () => {
    it("writes fetch with a JSON body", () => {
        const { code } = convertCurl(
            `curl https://x.io/api -H 'Content-Type: application/json' -d '{"a":[1,null]}'`,
            "fetch",
        );
        expect(code).toBe(`const response = await fetch("https://x.io/api", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
    },
    body: JSON.stringify({
        "a": [
            1,
            null
        ]
    }),
});
const data = await response.text();
`);
    });

    it("writes a bare fetch for a GET", () => {
        expect(convertCurl("curl https://x.io", "fetch").code).toBe(
            'const response = await fetch("https://x.io");\nconst data = await response.text();\n',
        );
    });

    it("writes FormData and Basic auth for fetch", () => {
        const { code } = convertCurl("curl -u سارا:pw -F a=1 -F f=@x.png https://x.io", "fetch");
        expect(code).toContain('form.append("a", "1");');
        expect(code).toContain('form.append("f", fileInput.files[0]); // x.png');
        expect(code).toContain(
            `"Authorization": "Basic ${btoa(String.fromCharCode(...new TextEncoder().encode("سارا:pw")))}"`,
        );
        expect(code).toContain("body: form,");
    });

    it("writes Python requests", () => {
        expect(
            convertCurl(
                `curl -X POST https://x.io -H 'X-Key: 1' --json '{"ok":true,"n":null}' -u a:b`,
                "python",
            ).code,
        ).toBe(`import requests

response = requests.post(
    "https://x.io",
    headers={
        "X-Key": "1",
        "Accept": "application/json",
    },
    json={
        "ok": True,
        "n": None,
    },
    auth=("a", "b"),
)
print(response.text)
`);
    });

    it("writes requests.request for other methods, and files for forms", () => {
        const { code } = convertCurl("curl -X PURGE -F f=@a.txt -F x=1 https://x.io", "python");
        expect(code).toContain('requests.request(\n    "PURGE",');
        expect(code).toContain('data={\n        "x": "1",\n    },');
        expect(code).toContain('"f": open("a.txt", "rb"),');
    });
});

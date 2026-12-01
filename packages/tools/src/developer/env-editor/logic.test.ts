import { describe, expect, it } from "vitest";
import { isSecret, parseEnv, quoteValue, writeEnv } from "./logic";

const sample = `# App
APP_NAME="Handy Web"
export PORT=8080
DEBUG=true # local only
DB_PASSWORD='p@ss "word"'
MULTI="line one
line two"
ESCAPED="a\\nb"
`;

describe("parseEnv", () => {
    it("reads values, quotes, export, comments, and line breaks", () => {
        const { items, issues } = parseEnv(sample);
        expect(issues).toEqual([]);
        const entries = items.filter((item) => item.kind === "entry");
        expect(entries.map((e) => [e.key, e.value, e.exported])).toEqual([
            ["APP_NAME", "Handy Web", false],
            ["PORT", "8080", true],
            ["DEBUG", "true", false],
            ["DB_PASSWORD", 'p@ss "word"', false],
            ["MULTI", "line one\nline two", false],
            ["ESCAPED", "a\nb", false],
        ]);
        expect(items[0]).toEqual({ kind: "comment", text: "# App" });
    });

    it("reports problems with their lines", () => {
        const { issues } = parseEnv('A=1\nnot a line\n1BAD=x\nA=2\nEMPTY=\nSPACES=a b\nOPEN="x\n');
        expect(issues).toEqual([
            { kind: "no-equals", line: 2 },
            { kind: "invalid-key", line: 3, key: "1BAD" },
            { kind: "duplicate", line: 4, key: "A" },
            { kind: "empty", line: 5, key: "EMPTY" },
            { kind: "spaces", line: 6, key: "SPACES" },
            { kind: "unclosed-quote", line: 7, key: "OPEN" },
        ]);
    });

    it("keeps # inside quotes and inside a word", () => {
        const entries = parseEnv('COLOR="#fff"\nURL=a#b\n').items.filter((i) => i.kind === "entry");
        expect(entries.map((e) => e.value)).toEqual(["#fff", "a#b"]);
    });
});

describe("isSecret", () => {
    it("finds secret keys and URLs with passwords", () => {
        expect(isSecret("DB_PASSWORD", "x")).toBe(true);
        expect(isSecret("STRIPE_API_KEY", "x")).toBe(true);
        expect(isSecret("GITHUB_TOKEN", "x")).toBe(true);
        expect(isSecret("REDIS_URL", "redis://user:pw@host:6379")).toBe(true);
        expect(isSecret("PORT", "8080")).toBe(false);
        expect(isSecret("KEYBOARD_LAYOUT", "us")).toBe(false);
    });
});

describe("quoteValue", () => {
    it("quotes only where needed", () => {
        expect(quoteValue("8080")).toBe("8080");
        expect(quoteValue("https://x.io/a")).toBe("https://x.io/a");
        expect(quoteValue("Handy Web")).toBe('"Handy Web"');
        expect(quoteValue('a"b\nc')).toBe('"a\\"b\\nc"');
        expect(quoteValue("سلام")).toBe('"سلام"');
    });
});

describe("writeEnv", () => {
    const parsed = parseEnv(sample);

    it("writes a clean .env that reads back the same", () => {
        const text = writeEnv(parsed, { output: "env", sort: false, dedupe: false });
        expect(text).toBe(`# App
APP_NAME="Handy Web"
export PORT=8080
DEBUG=true
DB_PASSWORD="p@ss \\"word\\""
MULTI="line one\\nline two"
ESCAPED="a\\nb"
`);
        const again = parseEnv(text).items.filter((i) => i.kind === "entry");
        expect(again.map((e) => e.value)).toEqual(
            parsed.items.filter((i) => i.kind === "entry").map((e) => e.value),
        );
    });

    it("writes .env.example without values, sorted", () => {
        expect(writeEnv(parsed, { output: "example", sort: true, dedupe: false })).toBe(
            "APP_NAME=\nDB_PASSWORD=\nDEBUG=\nESCAPED=\nMULTI=\nexport PORT=\n",
        );
    });

    it("keeps the last entry of a key when it removes duplicates, and writes JSON", () => {
        const dup = parseEnv("A=1\nB=2\nA=3\n");
        expect(writeEnv(dup, { output: "env", sort: false, dedupe: true })).toBe("B=2\nA=3\n");
        expect(JSON.parse(writeEnv(dup, { output: "json", sort: false, dedupe: false }))).toEqual({
            A: "3",
            B: "2",
        });
    });
});

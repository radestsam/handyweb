import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { parseToml, writeToml } from "./toml";

describe("parseToml", () => {
    it("reads the TOML spec example", () => {
        const doc = parseToml(`# This is a TOML document
title = "TOML Example"

[owner]
name = "Tom Preston-Werner"
dob = 1979-05-27T07:32:00-08:00

[database]
enabled = true
ports = [ 8000, 8001, 8002 ]
data = [ ["delta", "phi"], [3.14] ]
temp_targets = { cpu = 79.5, case = 72.0 }

[servers]

[servers.alpha]
ip = "10.0.0.1"
role = "frontend"

[servers.beta]
ip = "10.0.0.2"
role = "backend"
`);
        expect(doc).toEqual({
            title: "TOML Example",
            owner: { name: "Tom Preston-Werner", dob: "1979-05-27T07:32:00-08:00" },
            database: {
                enabled: true,
                ports: [8000, 8001, 8002],
                data: [["delta", "phi"], [3.14]],
                temp_targets: { cpu: 79.5, case: 72 },
            },
            servers: {
                alpha: { ip: "10.0.0.1", role: "frontend" },
                beta: { ip: "10.0.0.2", role: "backend" },
            },
        });
    });

    it("reads all string forms and escapes", () => {
        const doc = parseToml(`a = "tab\\there \\u00e9 \\U0001F600"
b = 'C:\\Users\\nodejs'
c = """
Roses are red
Violets are blue"""
d = """\\
    The quick \\
    brown fox."""
e = '''
first line
second'''
f = """two quotes ""inside"" ""\"""
`);
        expect(doc).toEqual({
            a: "tab\there é 😀",
            b: "C:\\Users\\nodejs",
            c: "Roses are red\nViolets are blue",
            d: "The quick brown fox.",
            e: "first line\nsecond",
            f: 'two quotes ""inside"" ""',
        });
    });

    it("reads numbers, booleans, dates, and dotted and quoted keys", () => {
        expect(
            parseToml(`int = +1_000
hex = 0xDEAD_BEEF
oct = 0o755
bin = 0b1101
flt = -6.02e23
inf = -inf
date = 1979-05-27
time = 07:32:00
"quoted key" = 1
site."google.com" = true
physical.color = "orange"`),
        ).toMatchObject({
            int: 1000,
            hex: 0xdeadbeef,
            oct: 493,
            bin: 13,
            flt: -6.02e23,
            inf: -Infinity,
            date: "1979-05-27",
            time: "07:32:00",
            "quoted key": 1,
            site: { "google.com": true },
            physical: { color: "orange" },
        });
    });

    it("reads arrays of tables with sub-tables", () => {
        expect(
            parseToml(`[[fruits]]
name = "apple"
[fruits.physical]
color = "red"
[[fruits]]
name = "banana"`),
        ).toEqual({ fruits: [{ name: "apple", physical: { color: "red" } }, { name: "banana" }] });
    });

    it.each([
        ["a = 1\na = 2", "a key set twice"],
        ["[t]\n[t]", "a table defined twice"],
        ['a = "open', "an open string"],
        ["a = 01", "a leading zero"],
        ["a = 1__0", "a double underscore"],
        ["a = 1 b = 2", "two values on a line"],
        ["a = {x = 1}\na.y = 2", "an inline table changed later"],
        ["= 1", "a missing key"],
    ])("rejects %s (%s)", (text) => {
        expect(() => parseToml(text)).toThrow(ToolFailure);
    });
});

describe("writeToml", () => {
    it("writes tables, arrays of tables, and quoted keys, and reads back the same", () => {
        const data = {
            title: 'سلام "world"',
            port: 8080,
            ratio: 0.5,
            tags: ["a", "b"],
            owner: { name: "Sara", contact: { email: "a@b.co" } },
            "key with space": true,
            items: [{ id: 1 }, { id: 2, meta: { x: 1 } }],
        };
        const text = writeToml(data);
        expect(text).toContain('title = "سلام \\"world\\""');
        expect(text).toContain('[owner]\nname = "Sara"');
        expect(text).toContain("[owner.contact]");
        expect(text).toContain('"key with space" = true');
        expect(text).toContain("[[items]]\nid = 1");
        expect(parseToml(text)).toEqual(data);
    });

    it("rejects null and a root that is not an object", () => {
        expect(() => writeToml({ a: null })).toThrow(ToolFailure);
        expect(() => writeToml([1])).toThrow(ToolFailure);
    });
});

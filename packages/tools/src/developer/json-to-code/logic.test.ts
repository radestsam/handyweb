import { describe, expect, it } from "vitest";
import { ToolFailure } from "@handyweb/core/runtime";
import { jsonToCode, pascalCase } from "./logic";

const sample = JSON.stringify({
    id: 7,
    user_name: "Sara",
    score: 12.5,
    active: true,
    address: { city: "Tehran", zip: null },
    tags: ["a", "b"],
    users: [{ id: 1, name: "A" }, { id: 2 }],
});

describe("pascalCase", () => {
    it("joins words and keeps ASCII letters only", () => {
        expect(pascalCase("user_name")).toBe("UserName");
        expect(pascalCase("user-name")).toBe("UserName");
        expect(pascalCase("userName")).toBe("UserName");
        expect(pascalCase("2fa")).toBe("T2fa");
        expect(pascalCase("نام")).toBe("T");
    });
});

describe("jsonToCode: TypeScript", () => {
    it("writes interfaces with the root first", () => {
        expect(jsonToCode(sample, { language: "typescript", rootName: "Root" })).toBe(
            `export interface Root {
    id: number;
    user_name: string;
    score: number;
    active: boolean;
    address: Address;
    tags: string[];
    users: User[];
}

export interface User {
    id: number;
    name?: string;
}

export interface Address {
    city: string;
    zip: null;
}
`,
        );
    });

    it("quotes keys that are not names and joins mixed types", () => {
        const code = jsonToCode('{"content-type":"x","v":[1,"a",null],"e":[],"o":{}}', {
            language: "typescript",
            rootName: "headers",
        });
        expect(code).toContain("export interface Headers {");
        expect(code).toContain('"content-type": string;');
        expect(code).toContain("v: (string | number | null)[];");
        expect(code).toContain("e: unknown[];");
        expect(code).toContain("o: Record<string, unknown>;");
    });

    it("writes an alias for a root array", () => {
        expect(jsonToCode('[{"a":1},{"a":2,"b":null}]', { language: "typescript", rootName: "" }))
            .toBe(`export type Root = RootItem[];

export interface RootItem {
    a: number;
    b?: null;
}
`);
    });

    it("shares one name between objects with the same fields", () => {
        const code = jsonToCode('{"from":{"x":1,"y":2},"to":{"x":3,"y":4}}', {
            language: "typescript",
            rootName: "Line",
        });
        expect(code).toContain("from: From;");
        expect(code).toContain("to: From;");
        expect(code.match(/interface/g)).toHaveLength(2);
    });

    it("gives different objects with the same key different names", () => {
        const code = jsonToCode('{"a":{"item":{"x":1}},"b":{"item":{"y":"s"}}}', {
            language: "typescript",
            rootName: "Root",
        });
        expect(code).toContain("interface Item {");
        expect(code).toContain("interface Item2 {");
    });
});

describe("jsonToCode: Go", () => {
    it("writes aligned structs with JSON tags", () => {
        const code = jsonToCode(sample, { language: "go", rootName: "Root" });
        expect(code.startsWith("package main\n\ntype Root struct {\n")).toBe(true);
        expect(code).toContain('\tID       int64    `json:"id"`');
        expect(code).toContain('\tUserName string   `json:"user_name"`');
        expect(code).toContain('\tScore    float64  `json:"score"`');
        expect(code).toContain('\tTags     []string `json:"tags"`');
        expect(code).toContain('\tName string `json:"name,omitempty"`');
        expect(code).toContain('\tZip  any    `json:"zip"`');
    });

    it("uses a pointer for a nullable value and any for mixed types", () => {
        const code = jsonToCode('[{"n":1,"m":"x"},{"n":null,"m":2}]', {
            language: "go",
            rootName: "Rows",
        });
        expect(code).toContain("type Rows []Row");
        expect(code).toContain('\tN *int64 `json:"n"`');
        expect(code).toContain('\tM any    `json:"m"`');
    });

    it("writes int and float in one field as float64", () => {
        expect(jsonToCode('[{"v":1},{"v":1.5}]', { language: "go", rootName: "R" })).toContain(
            "V float64",
        );
    });
});

describe("jsonToCode: Python", () => {
    it("writes TypedDict classes before their first use", () => {
        expect(jsonToCode(sample, { language: "python", rootName: "Root" })).toBe(
            `from typing import NotRequired, TypedDict

class Address(TypedDict):
    city: str
    zip: None

class User(TypedDict):
    id: int
    name: NotRequired[str]

class Root(TypedDict):
    id: int
    user_name: str
    score: float
    active: bool
    address: Address
    tags: list[str]
    users: list[User]
`,
        );
    });

    it("uses the functional form for keys that are not names", () => {
        const code = jsonToCode('{"class":1,"a b":[]}', { language: "python", rootName: "R" });
        expect(code).toContain("from typing import Any, TypedDict");
        expect(code).toContain('R = TypedDict(\n    "R",\n    {\n        "class": int,');
        expect(code).toContain('"a b": list[Any],');
    });

    it("writes an alias for a root value that is not an object", () => {
        expect(jsonToCode("[1, 2.5]", { language: "python", rootName: "Values" })).toBe(
            "Values = list[float]\n",
        );
    });
});

describe("jsonToCode: errors", () => {
    it("rejects invalid JSON", () => {
        expect(() => jsonToCode("{", { language: "go", rootName: "R" })).toThrow(ToolFailure);
    });

    it("rejects data nested too deep", () => {
        const deep = "[".repeat(80) + "]".repeat(80);
        expect(() => jsonToCode(deep, { language: "go", rootName: "R" })).toThrow(ToolFailure);
    });
});

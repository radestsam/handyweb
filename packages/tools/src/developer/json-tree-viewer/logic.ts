import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Helpers for the JSON tree: the kind of each value, a short preview, the
 * path of a node in JSONPath and JavaScript notation, and the size of the
 * whole document.
 */

export type JsonKind = "object" | "array" | "string" | "number" | "boolean" | "null";

export type PathSegment = string | number;

export function kindOf(value: unknown): JsonKind {
    if (value === null) return "null";
    if (Array.isArray(value)) return "array";
    return typeof value as JsonKind;
}

export function parseJson(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch (error) {
        throw new ToolFailure(
            "invalid-input",
            { fa: "ورودی JSON معتبر نیست.", en: "The input is not valid JSON." },
            error instanceof Error ? error.message : undefined,
        );
    }
}

const NAME = /^[A-Za-z_$][\w$]*$/;

/** The JSONPath of a node: $.users[0]['first name']. */
export function jsonPath(path: readonly PathSegment[]): string {
    return (
        "$" +
        path
            .map((segment) =>
                typeof segment === "number"
                    ? `[${segment}]`
                    : NAME.test(segment)
                      ? `.${segment}`
                      : `['${segment.replace(/\\/g, "\\\\").replace(/'/g, "\\'")}']`,
            )
            .join("")
    );
}

/** The JavaScript accessor of a node: data.users[0]["first name"]. */
export function jsPath(path: readonly PathSegment[], root = "data"): string {
    return (
        root +
        path
            .map((segment) =>
                typeof segment === "number"
                    ? `[${segment}]`
                    : NAME.test(segment)
                      ? `.${segment}`
                      : `[${JSON.stringify(segment)}]`,
            )
            .join("")
    );
}

/** A one-line view of a leaf value, cut at `max` characters. */
export function preview(value: unknown, max = 120): string {
    const text = JSON.stringify(value) ?? "";
    return [...text].length > max ? `${[...text].slice(0, max - 1).join("")}…` : text;
}

export interface JsonStats {
    /** Every value, the root included. */
    nodes: number;
    /** The deepest level; the root is level 0. */
    depth: number;
    objects: number;
    arrays: number;
}

export function stats(value: unknown): JsonStats {
    const out: JsonStats = { nodes: 0, depth: 0, objects: 0, arrays: 0 };
    // A loop, not recursion, so very deep input cannot overflow the stack.
    const stack: Array<[unknown, number]> = [[value, 0]];
    while (stack.length) {
        const [node, level] = stack.pop() as [unknown, number];
        out.nodes++;
        if (level > out.depth) out.depth = level;
        if (node !== null && typeof node === "object") {
            if (Array.isArray(node)) out.arrays++;
            else out.objects++;
            for (const child of Object.values(node)) stack.push([child, level + 1]);
        }
    }
    return out;
}

/** The paths of every object and array down to `depth` levels, for "expand to level". */
export function containerPaths(value: unknown, depth: number): string[] {
    const out: string[] = [];
    const walk = (node: unknown, path: PathSegment[]) => {
        if (node === null || typeof node !== "object" || path.length > depth) return;
        out.push(jsonPath(path));
        if (path.length === depth) return;
        const entries = Array.isArray(node)
            ? node.map((child, index) => [index, child] as const)
            : Object.entries(node);
        for (const [key, child] of entries) walk(child, [...path, key]);
    };
    walk(value, []);
    return out;
}

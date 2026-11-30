import { ToolFailure } from "@handyweb/core/runtime";

/*
 * JSONPath as RFC 9535 defines it: names, wildcards, indexes, slices,
 * unions, descendants (..), and filters with comparisons, &&, ||, !, and the
 * functions length(), count(), match(), search(), and value(). The query is
 * parsed into a small tree first, then run against the data.
 */

type Json = null | boolean | number | string | Json[] | { [key: string]: Json };

export interface Match {
    /** The normalized path of the node: $['store']['book'][0]. */
    path: string;
    value: Json;
}

/** The most nodes that one query returns. */
export const MAX_RESULTS = 10_000;

type Selector =
    | { type: "name"; name: string }
    | { type: "wildcard" }
    | { type: "index"; index: number }
    | { type: "slice"; start: number | null; end: number | null; step: number | null }
    | { type: "filter"; expr: Expr };

interface Segment {
    descendant: boolean;
    selectors: Selector[];
}

interface Query {
    relative: boolean;
    segments: Segment[];
}

type Comparable =
    | { type: "literal"; value: Json }
    | { type: "query"; query: Query }
    | { type: "function"; name: string; args: Arg[] };

type Arg = Comparable | { type: "expr"; expr: Expr };

type Expr =
    | { type: "or"; items: Expr[] }
    | { type: "and"; items: Expr[] }
    | { type: "not"; expr: Expr }
    | { type: "compare"; op: string; left: Comparable; right: Comparable }
    | { type: "test"; target: Comparable };

function syntaxError(position: number, en: string, fa: string): ToolFailure {
    return new ToolFailure(
        "invalid-input",
        {
            fa: `خطای نگارش در نویسه ${position + 1}: ${fa}`,
            en: `Syntax error at character ${position + 1}: ${en}`,
        },
        "syntax",
    );
}

const NAME_FIRST = /[A-Za-z_\u0080-\uFFFF]/;
const NAME_CHAR = /[A-Za-z0-9_\u0080-\uFFFF]/;
const FUNCTIONS = new Set(["length", "count", "match", "search", "value"]);

class Parser {
    private pos = 0;
    constructor(private readonly text: string) {}

    parse(): Query {
        this.skipSpace();
        if (this.text[this.pos] !== "$") {
            throw syntaxError(this.pos, "a query starts with $.", "پرس‌وجو با $ آغاز می‌شود.");
        }
        const query = this.query();
        this.skipSpace();
        if (this.pos < this.text.length) {
            throw syntaxError(this.pos, "unexpected character.", "نویسه نابه‌جا.");
        }
        return query;
    }

    private peek(offset = 0): string {
        return this.text[this.pos + offset] ?? "";
    }

    private skipSpace(): void {
        while (/[ \t\n\r]/.test(this.peek())) this.pos++;
    }

    private expect(char: string): void {
        this.skipSpace();
        if (this.peek() !== char) {
            throw syntaxError(this.pos, `expected "${char}".`, `«${char}» لازم است.`);
        }
        this.pos++;
    }

    /** $ or @, then segments. */
    private query(): Query {
        const relative = this.peek() === "@";
        this.pos++;
        const segments: Segment[] = [];
        for (;;) {
            const start = this.pos;
            this.skipSpace();
            if (this.peek() === "." && this.peek(1) === ".") {
                this.pos += 2;
                if (this.peek() === "[")
                    segments.push({ descendant: true, selectors: this.bracket() });
                else segments.push({ descendant: true, selectors: [this.dotSelector()] });
            } else if (this.peek() === ".") {
                this.pos++;
                segments.push({ descendant: false, selectors: [this.dotSelector()] });
            } else if (this.peek() === "[") {
                segments.push({ descendant: false, selectors: this.bracket() });
            } else {
                this.pos = start;
                return { relative, segments };
            }
        }
    }

    private dotSelector(): Selector {
        if (this.peek() === "*") {
            this.pos++;
            return { type: "wildcard" };
        }
        if (!NAME_FIRST.test(this.peek())) {
            throw syntaxError(this.pos, "expected a name or *.", "نام یا * لازم است.");
        }
        const start = this.pos;
        while (NAME_CHAR.test(this.peek())) this.pos++;
        return { type: "name", name: this.text.slice(start, this.pos) };
    }

    private bracket(): Selector[] {
        this.pos++;
        const selectors: Selector[] = [this.selector()];
        this.skipSpace();
        while (this.peek() === ",") {
            this.pos++;
            selectors.push(this.selector());
            this.skipSpace();
        }
        this.expect("]");
        return selectors;
    }

    private selector(): Selector {
        this.skipSpace();
        const char = this.peek();
        if (char === "'" || char === '"') return { type: "name", name: this.string() };
        if (char === "*") {
            this.pos++;
            return { type: "wildcard" };
        }
        if (char === "?") {
            this.pos++;
            return { type: "filter", expr: this.or() };
        }
        const start = this.optionalInt();
        this.skipSpace();
        if (this.peek() !== ":") {
            if (start === null) {
                throw syntaxError(this.pos, "expected a selector.", "گزینشگر لازم است.");
            }
            return { type: "index", index: start };
        }
        this.pos++;
        const end = this.optionalInt();
        let step: number | null = null;
        this.skipSpace();
        if (this.peek() === ":") {
            this.pos++;
            step = this.optionalInt();
        }
        return { type: "slice", start, end, step };
    }

    private optionalInt(): number | null {
        this.skipSpace();
        const match = /^-?(0|[1-9]\d*)/.exec(this.text.slice(this.pos));
        if (!match) return null;
        this.pos += match[0].length;
        const value = Number(match[0]);
        if (!Number.isSafeInteger(value)) {
            throw syntaxError(this.pos, "the number is too large.", "عدد بیش از اندازه بزرگ است.");
        }
        return value;
    }

    private string(): string {
        const quote = this.peek();
        const start = this.pos;
        this.pos++;
        let out = "";
        for (;;) {
            const char = this.peek();
            if (char === "") {
                throw syntaxError(start, "the string is not closed.", "رشته بسته نشده است.");
            }
            this.pos++;
            if (char === quote) return out;
            if (char !== "\\") {
                out += char;
                continue;
            }
            const escape = this.peek();
            this.pos++;
            const simple: Record<string, string> = {
                b: "\b",
                f: "\f",
                n: "\n",
                r: "\r",
                t: "\t",
                "/": "/",
                "\\": "\\",
                "'": "'",
                '"': '"',
            };
            if (escape in simple) out += simple[escape];
            else if (
                escape === "u" &&
                /^[0-9a-fA-F]{4}$/.test(this.text.slice(this.pos, this.pos + 4))
            ) {
                out += String.fromCharCode(parseInt(this.text.slice(this.pos, this.pos + 4), 16));
                this.pos += 4;
            } else {
                throw syntaxError(this.pos - 1, "unknown escape.", "گریز ناشناخته.");
            }
        }
    }

    private or(): Expr {
        const items = [this.and()];
        this.skipSpace();
        while (this.peek() === "|" && this.peek(1) === "|") {
            this.pos += 2;
            items.push(this.and());
            this.skipSpace();
        }
        return items.length === 1 ? (items[0] as Expr) : { type: "or", items };
    }

    private and(): Expr {
        const items = [this.basic()];
        this.skipSpace();
        while (this.peek() === "&" && this.peek(1) === "&") {
            this.pos += 2;
            items.push(this.basic());
            this.skipSpace();
        }
        return items.length === 1 ? (items[0] as Expr) : { type: "and", items };
    }

    private basic(): Expr {
        this.skipSpace();
        if (this.peek() === "!") {
            this.pos++;
            return { type: "not", expr: this.basic() };
        }
        if (this.peek() === "(") {
            this.pos++;
            const expr = this.or();
            this.expect(")");
            return expr;
        }
        const left = this.comparable();
        this.skipSpace();
        const op = /^(==|!=|<=|>=|<|>)/.exec(this.text.slice(this.pos))?.[0];
        if (!op) {
            if (left.type === "literal") {
                throw syntaxError(
                    this.pos,
                    "a value alone is not a test.",
                    "یک مقدار به‌تنهایی آزمون نیست.",
                );
            }
            return { type: "test", target: left };
        }
        this.pos += op.length;
        return { type: "compare", op, left, right: this.comparable() };
    }

    private comparable(): Comparable {
        this.skipSpace();
        const char = this.peek();
        if (char === "$" || char === "@") return { type: "query", query: this.query() };
        if (char === "'" || char === '"') return { type: "literal", value: this.string() };
        const rest = this.text.slice(this.pos);
        const word = /^(true|false|null)\b/.exec(rest)?.[0];
        if (word) {
            this.pos += word.length;
            return { type: "literal", value: word === "null" ? null : word === "true" };
        }
        const number = /^-?(0|[1-9]\d*)(\.\d+)?([eE][-+]?\d+)?/.exec(rest)?.[0];
        if (number) {
            this.pos += number.length;
            return { type: "literal", value: Number(number) };
        }
        const name = /^[a-z][a-z0-9_]*(?=\s*\()/.exec(rest)?.[0];
        if (name) {
            if (!FUNCTIONS.has(name)) {
                throw syntaxError(
                    this.pos,
                    `unknown function ${name}().`,
                    `تابع ناشناخته ${name}().`,
                );
            }
            this.pos += name.length;
            this.expect("(");
            const args: Arg[] = [];
            this.skipSpace();
            if (this.peek() !== ")") {
                args.push(this.argument());
                this.skipSpace();
                while (this.peek() === ",") {
                    this.pos++;
                    args.push(this.argument());
                    this.skipSpace();
                }
            }
            this.expect(")");
            const arity = name === "match" || name === "search" ? 2 : 1;
            if (args.length !== arity) {
                throw syntaxError(
                    this.pos,
                    `${name}() takes ${arity} argument${arity > 1 ? "s" : ""}.`,
                    `${name}() به ${arity} آرگومان نیاز دارد.`,
                );
            }
            return { type: "function", name, args };
        }
        throw syntaxError(this.pos, "expected a value or a query.", "مقدار یا پرس‌وجو لازم است.");
    }

    private argument(): Arg {
        this.skipSpace();
        if (this.peek() === "!" || this.peek() === "(") return { type: "expr", expr: this.or() };
        return this.comparable();
    }
}

export function parseQuery(text: string): Query {
    return new Parser(text).parse();
}

/* Evaluation */

interface Node {
    value: Json;
    path: string;
}

function childPath(path: string, key: string | number): string {
    if (typeof key === "number") return `${path}[${key}]`;
    const escaped = key
        .replace(/\\/g, "\\\\")
        .replace(/'/g, "\\'")
        .replace(/[\u0000-\u001f]/g, (char) => {
            const named: Record<string, string> = {
                "\b": "\\b",
                "\f": "\\f",
                "\n": "\\n",
                "\r": "\\r",
                "\t": "\\t",
            };
            return named[char] ?? `\\u${char.charCodeAt(0).toString(16).padStart(4, "0")}`;
        });
    return `${path}['${escaped}']`;
}

function children(node: Node): Node[] {
    const value = node.value;
    if (Array.isArray(value))
        return value.map((child, i) => ({ value: child, path: childPath(node.path, i) }));
    if (value !== null && typeof value === "object") {
        return Object.entries(value).map(([key, child]) => ({
            value: child,
            path: childPath(node.path, key),
        }));
    }
    return [];
}

function descendants(node: Node): Node[] {
    const out: Node[] = [];
    const stack = [node];
    while (stack.length) {
        const current = stack.pop() as Node;
        out.push(current);
        const kids = children(current);
        for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i] as Node);
    }
    return out;
}

function sliceIndexes(length: number, selector: Extract<Selector, { type: "slice" }>): number[] {
    const step = selector.step ?? 1;
    if (step === 0) return [];
    const normalize = (i: number) => (i >= 0 ? i : length + i);
    const out: number[] = [];
    if (step > 0) {
        const start = Math.min(Math.max(normalize(selector.start ?? 0), 0), length);
        const end = Math.min(Math.max(normalize(selector.end ?? length), 0), length);
        for (let i = start; i < end; i += step) out.push(i);
    } else {
        const start = Math.min(Math.max(normalize(selector.start ?? length - 1), -1), length - 1);
        const end = Math.min(
            Math.max(selector.end === null ? -1 : normalize(selector.end), -1),
            length - 1,
        );
        for (let i = start; i > end; i += step) out.push(i);
    }
    return out;
}

class Evaluator {
    constructor(private readonly root: Node) {}

    run(query: Query, current: Node): Node[] {
        let nodes = [query.relative ? current : this.root];
        for (const segment of query.segments) {
            const next: Node[] = [];
            for (const node of nodes) {
                const targets = segment.descendant ? descendants(node) : [node];
                for (const target of targets) {
                    for (const selector of segment.selectors) {
                        this.select(target, selector, next);
                        if (next.length > MAX_RESULTS) {
                            throw new ToolFailure(
                                "too-large",
                                {
                                    fa: `پرس‌وجو بیش از ${MAX_RESULTS.toLocaleString("fa-IR")} گره برمی‌گرداند.`,
                                    en: `The query returns more than ${MAX_RESULTS.toLocaleString("en")} nodes.`,
                                },
                                "results",
                            );
                        }
                    }
                }
            }
            nodes = next;
        }
        return nodes;
    }

    private select(node: Node, selector: Selector, out: Node[]): void {
        const value = node.value;
        switch (selector.type) {
            case "name":
                if (
                    value !== null &&
                    typeof value === "object" &&
                    !Array.isArray(value) &&
                    Object.hasOwn(value, selector.name)
                ) {
                    out.push({
                        value: value[selector.name] as Json,
                        path: childPath(node.path, selector.name),
                    });
                }
                return;
            case "wildcard":
                out.push(...children(node));
                return;
            case "index": {
                if (!Array.isArray(value)) return;
                const index = selector.index >= 0 ? selector.index : value.length + selector.index;
                if (index >= 0 && index < value.length) {
                    out.push({ value: value[index] as Json, path: childPath(node.path, index) });
                }
                return;
            }
            case "slice":
                if (!Array.isArray(value)) return;
                for (const index of sliceIndexes(value.length, selector)) {
                    out.push({ value: value[index] as Json, path: childPath(node.path, index) });
                }
                return;
            case "filter":
                for (const child of children(node))
                    if (this.test(selector.expr, child)) out.push(child);
        }
    }

    private test(expr: Expr, current: Node): boolean {
        switch (expr.type) {
            case "or":
                return expr.items.some((item) => this.test(item, current));
            case "and":
                return expr.items.every((item) => this.test(item, current));
            case "not":
                return !this.test(expr.expr, current);
            case "test": {
                if (expr.target.type === "query")
                    return this.run(expr.target.query, current).length > 0;
                const result = this.value(expr.target, current);
                return result === true;
            }
            case "compare":
                return compare(
                    expr.op,
                    this.value(expr.left, current),
                    this.value(expr.right, current),
                );
        }
    }

    /** The value of a comparable. `undefined` is "Nothing" in RFC 9535. */
    private value(item: Arg, current: Node): Json | undefined {
        if (item.type === "expr") return this.test(item.expr, current);
        if (item.type === "literal") return item.value;
        if (item.type === "query") {
            const nodes = this.run(item.query, current);
            return nodes.length === 1 ? (nodes[0] as Node).value : undefined;
        }
        const [first, second] = item.args as [Arg, Arg | undefined];
        switch (item.name) {
            case "count":
                return first.type === "query" ? this.run(first.query, current).length : undefined;
            case "value": {
                if (first.type !== "query") return this.value(first, current);
                const nodes = this.run(first.query, current);
                return nodes.length === 1 ? (nodes[0] as Node).value : undefined;
            }
            case "length": {
                const value = this.value(first, current);
                if (typeof value === "string") return [...value].length;
                if (Array.isArray(value)) return value.length;
                if (value !== null && typeof value === "object") return Object.keys(value).length;
                return undefined;
            }
            default: {
                const text = this.value(first, current);
                const pattern = this.value(second as Arg, current);
                if (typeof text !== "string" || typeof pattern !== "string") return false;
                try {
                    const regex = new RegExp(
                        item.name === "match" ? `^(?:${pattern})$` : pattern,
                        "u",
                    );
                    return regex.test(text);
                } catch {
                    return false;
                }
            }
        }
    }
}

function equal(a: Json | undefined, b: Json | undefined): boolean {
    if (a === undefined || b === undefined) return a === b;
    if (a === null || b === null || typeof a !== "object" || typeof b !== "object") return a === b;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (Array.isArray(a) && Array.isArray(b)) {
        return a.length === b.length && a.every((item, i) => equal(item, b[i]));
    }
    const objA = a as Record<string, Json>;
    const objB = b as Record<string, Json>;
    const keys = Object.keys(objA);
    return (
        keys.length === Object.keys(objB).length &&
        keys.every((key) => Object.hasOwn(objB, key) && equal(objA[key], objB[key]))
    );
}

function less(a: Json | undefined, b: Json | undefined): boolean {
    if (typeof a === "number" && typeof b === "number") return a < b;
    if (typeof a === "string" && typeof b === "string") return a < b;
    return false;
}

function compare(op: string, a: Json | undefined, b: Json | undefined): boolean {
    switch (op) {
        case "==":
            return equal(a, b);
        case "!=":
            return !equal(a, b);
        case "<":
            return less(a, b);
        case ">":
            return less(b, a);
        case "<=":
            return less(a, b) || equal(a, b);
        default:
            return less(b, a) || equal(a, b);
    }
}

/** Runs a JSONPath query on JSON text. */
export function runQuery(json: string, query: string): Match[] {
    const parsed = parseQuery(query);
    let data: Json;
    try {
        data = JSON.parse(json) as Json;
    } catch (error) {
        throw new ToolFailure(
            "invalid-input",
            { fa: "ورودی JSON معتبر نیست.", en: "The input is not valid JSON." },
            error instanceof Error ? error.message : undefined,
        );
    }
    const root = { value: data, path: "$" };
    return new Evaluator(root).run(parsed, root);
}

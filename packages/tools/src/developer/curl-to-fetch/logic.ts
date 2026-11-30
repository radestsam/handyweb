import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Reads a curl command (as a shell would split it) into a request, and
 * writes the same request as JavaScript fetch() or Python requests code.
 * The tool never runs the request.
 */

export type Target = "fetch" | "python";

export type Body =
    | { kind: "none" }
    | { kind: "raw"; text: string }
    | { kind: "json"; text: string }
    | { kind: "form"; fields: Array<{ name: string; value: string; file: boolean }> };

export interface CurlRequest {
    method: string;
    url: string;
    headers: Array<[string, string]>;
    body: Body;
    /** From -u user:password. */
    auth: { user: string; password: string } | null;
    /** Options that the code does not reproduce, such as -k or -L. */
    ignored: string[];
    /** Data that curl reads from a file, which the code cannot read. */
    files: string[];
}

function fail(fa: string, en: string, detail?: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

const ANSI_ESCAPES: Record<string, string> = {
    n: "\n",
    t: "\t",
    r: "\r",
    "\\": "\\",
    "'": "'",
    '"': '"',
    a: "\x07",
    b: "\b",
    e: "\x1b",
    f: "\f",
    v: "\v",
};

/** Splits a command line into words, like a POSIX shell (quotes, escapes, line continuations). */
export function tokenize(command: string): string[] {
    const words: string[] = [];
    let word = "";
    let started = false;
    let i = 0;
    const text = command.replace(/\r\n?/g, "\n");
    while (i < text.length) {
        const char = text[i] as string;
        if (char === "\\" && text[i + 1] === "\n") {
            i += 2;
            continue;
        }
        if (/\s/.test(char)) {
            if (started) words.push(word);
            word = "";
            started = false;
            i++;
            continue;
        }
        started = true;
        if (char === "'") {
            const end = text.indexOf("'", i + 1);
            if (end < 0)
                throw fail("یک گیومه تکی بسته نشده است.", "A single quote is not closed.", "quote");
            word += text.slice(i + 1, end);
            i = end + 1;
        } else if (char === "$" && text[i + 1] === "'") {
            // ANSI-C quoting: $'line\nbreak'
            i += 2;
            while (i < text.length && text[i] !== "'") {
                if (text[i] === "\\") {
                    const next = text[i + 1] ?? "";
                    if (next === "x" && /^[0-9a-fA-F]{2}$/.test(text.slice(i + 2, i + 4))) {
                        word += String.fromCharCode(parseInt(text.slice(i + 2, i + 4), 16));
                        i += 4;
                    } else if (next === "u" && /^[0-9a-fA-F]{4}$/.test(text.slice(i + 2, i + 6))) {
                        word += String.fromCharCode(parseInt(text.slice(i + 2, i + 6), 16));
                        i += 6;
                    } else {
                        word += ANSI_ESCAPES[next] ?? `\\${next}`;
                        i += 2;
                    }
                } else {
                    word += text[i];
                    i++;
                }
            }
            if (i >= text.length)
                throw fail("یک گیومه تکی بسته نشده است.", "A single quote is not closed.", "quote");
            i++;
        } else if (char === '"') {
            i++;
            while (i < text.length && text[i] !== '"') {
                if (text[i] === "\\" && /["\\$`\n]/.test(text[i + 1] ?? "")) {
                    if (text[i + 1] !== "\n") word += text[i + 1];
                    i += 2;
                } else {
                    word += text[i];
                    i++;
                }
            }
            if (i >= text.length)
                throw fail(
                    "یک گیومه دوتایی بسته نشده است.",
                    "A double quote is not closed.",
                    "quote",
                );
            i++;
        } else if (char === "\\") {
            word += text[i + 1] ?? "";
            i += 2;
        } else {
            word += char;
            i++;
        }
    }
    if (started) words.push(word);
    return words;
}

/** Options that take a value, by every name curl knows them by. */
const WITH_VALUE: Record<string, string> = {
    "-X": "request",
    "--request": "request",
    "-H": "header",
    "--header": "header",
    "-d": "data",
    "--data": "data",
    "--data-ascii": "data",
    "--data-binary": "data-binary",
    "--data-raw": "data-raw",
    "--data-urlencode": "data-urlencode",
    "--json": "json",
    "-F": "form",
    "--form": "form",
    "--form-string": "form-string",
    "-u": "user",
    "--user": "user",
    "-b": "cookie",
    "--cookie": "cookie",
    "-A": "user-agent",
    "--user-agent": "user-agent",
    "-e": "referer",
    "--referer": "referer",
    "--url": "url",
    "-o": "ignore",
    "--output": "ignore",
    "-m": "ignore",
    "--max-time": "ignore",
    "--connect-timeout": "ignore",
    "-x": "ignore",
    "--proxy": "ignore",
    "--retry": "ignore",
    "-w": "ignore",
    "--write-out": "ignore",
    "--cacert": "ignore",
    "--cert": "ignore",
    "--key": "ignore",
    "-c": "ignore",
    "--cookie-jar": "ignore",
    "--resolve": "ignore",
};

const FLAGS: Record<string, string> = {
    "-G": "get",
    "--get": "get",
    "-I": "head",
    "--head": "head",
    "-L": "ignore",
    "--location": "ignore",
    "-k": "ignore",
    "--insecure": "ignore",
    "-s": "quiet",
    "--silent": "quiet",
    "-S": "quiet",
    "--show-error": "quiet",
    "-v": "quiet",
    "--verbose": "quiet",
    "-i": "quiet",
    "--include": "quiet",
    "--compressed": "quiet",
    "-f": "quiet",
    "--fail": "quiet",
    "-#": "quiet",
    "--progress-bar": "quiet",
    "--http1.1": "ignore",
    "--http2": "ignore",
    "--http3": "ignore",
    "-0": "ignore",
    "--http1.0": "ignore",
};

function encodeUrlencoded(value: string): string {
    // --data-urlencode forms: "content", "=content", "name=content", "@file", "name@file".
    const eq = value.indexOf("=");
    if (eq < 0) return encodeURIComponent(value);
    const name = value.slice(0, eq);
    const content = encodeURIComponent(value.slice(eq + 1));
    return name === "" ? content : `${name}=${content}`;
}

/** Reads a curl command into a request. */
export function parseCurl(command: string): CurlRequest {
    const words = tokenize(command.trim());
    if (words[0] !== "curl") {
        throw fail("فرمان باید با curl آغاز شود.", "The command must start with curl.", "not curl");
    }
    const request: CurlRequest = {
        method: "",
        url: "",
        headers: [],
        body: { kind: "none" },
        auth: null,
        ignored: [],
        files: [],
    };
    const data: string[] = [];
    let json = false;
    let get = false;
    let head = false;
    const form: Array<{ name: string; value: string; file: boolean }> = [];

    const take = (option: string, value: string) => {
        switch (WITH_VALUE[option]) {
            case "request":
                request.method = value.toUpperCase();
                return;
            case "header": {
                const colon = value.indexOf(":");
                if (colon > 0)
                    request.headers.push([
                        value.slice(0, colon).trim(),
                        value.slice(colon + 1).trim(),
                    ]);
                return;
            }
            case "data":
            case "data-binary":
                if (value.startsWith("@")) {
                    request.files.push(value.slice(1));
                    data.push(`<${value.slice(1)}>`);
                } else {
                    data.push(WITH_VALUE[option] === "data" ? value.replace(/[\r\n]/g, "") : value);
                }
                return;
            case "data-raw":
                data.push(value);
                return;
            case "data-urlencode":
                data.push(encodeUrlencoded(value));
                return;
            case "json":
                json = true;
                data.push(value);
                return;
            case "form":
            case "form-string": {
                const eq = value.indexOf("=");
                const name = eq < 0 ? value : value.slice(0, eq);
                let field = eq < 0 ? "" : value.slice(eq + 1);
                const file = WITH_VALUE[option] === "form" && /^[@<]/.test(field);
                if (file) {
                    field = field.slice(1).replace(/;type=.*$/, "");
                    request.files.push(field);
                } else if (WITH_VALUE[option] === "form") {
                    field = field.replace(/^"(.*)"$/, "$1");
                }
                form.push({ name, value: field, file });
                return;
            }
            case "user": {
                const colon = value.indexOf(":");
                request.auth =
                    colon < 0
                        ? { user: value, password: "" }
                        : { user: value.slice(0, colon), password: value.slice(colon + 1) };
                return;
            }
            case "cookie":
                if (value.includes("=")) request.headers.push(["Cookie", value]);
                else request.ignored.push(`${option} ${value}`);
                return;
            case "user-agent":
                request.headers.push(["User-Agent", value]);
                return;
            case "referer":
                request.headers.push(["Referer", value]);
                return;
            case "url":
                request.url = value;
                return;
            default:
                request.ignored.push(`${option} ${value}`);
        }
    };

    for (let i = 1; i < words.length; i++) {
        const word = words[i] as string;
        if (
            word.startsWith("--") &&
            word.includes("=") &&
            WITH_VALUE[word.slice(0, word.indexOf("="))]
        ) {
            const eq = word.indexOf("=");
            take(word.slice(0, eq), word.slice(eq + 1));
        } else if (WITH_VALUE[word]) {
            const value = words[i + 1];
            if (value === undefined)
                throw fail(`گزینه ${word} مقدار ندارد.`, `The option ${word} has no value.`, word);
            take(word, value);
            i++;
        } else if (/^-[A-Za-z]./.test(word) && WITH_VALUE[word.slice(0, 2)]) {
            // A short option with its value attached: -XPOST, -H'a: b'.
            take(word.slice(0, 2), word.slice(2));
        } else if (FLAGS[word]) {
            if (FLAGS[word] === "get") get = true;
            else if (FLAGS[word] === "head") head = true;
            else if (FLAGS[word] === "ignore") request.ignored.push(word);
        } else if (
            /^-[A-Za-z]{2,}$/.test(word) &&
            [...word.slice(1)].every((c) => FLAGS[`-${c}`])
        ) {
            // Combined short flags: -sSL.
            for (const c of word.slice(1)) {
                const flag = FLAGS[`-${c}`];
                if (flag === "get") get = true;
                else if (flag === "head") head = true;
                else if (flag === "ignore") request.ignored.push(`-${c}`);
            }
        } else if (word.startsWith("-") && word.length > 1) {
            request.ignored.push(word);
        } else if (!request.url) {
            request.url = word;
        } else {
            request.ignored.push(word);
        }
    }

    if (!request.url) throw fail("نشانی (URL) در فرمان نیست.", "The command has no URL.", "no url");
    if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(request.url)) request.url = `http://${request.url}`;

    const hasHeader = (name: string) =>
        request.headers.some(([key]) => key.toLowerCase() === name.toLowerCase());

    if (form.length) {
        request.body = { kind: "form", fields: form };
        request.method ||= "POST";
    } else if (data.length) {
        const text = data.join("&");
        if (get) {
            request.url += (request.url.includes("?") ? "&" : "?") + text;
        } else {
            if (json) {
                if (!hasHeader("Content-Type"))
                    request.headers.push(["Content-Type", "application/json"]);
                if (!hasHeader("Accept")) request.headers.push(["Accept", "application/json"]);
            } else if (!hasHeader("Content-Type")) {
                request.headers.push(["Content-Type", "application/x-www-form-urlencoded"]);
            }
            const type =
                request.headers.find(([key]) => key.toLowerCase() === "content-type")?.[1] ?? "";
            request.body = /\bjson\b/i.test(type) ? { kind: "json", text } : { kind: "raw", text };
            request.method ||= "POST";
        }
    }
    request.method ||= head ? "HEAD" : "GET";
    return request;
}

/* Code writers */

function js(value: string): string {
    return JSON.stringify(value);
}

function parsedJson(text: string): unknown {
    try {
        return JSON.parse(text);
    } catch {
        return undefined;
    }
}

function indent(text: string, spaces: number): string {
    return text.replace(/\n/g, `\n${" ".repeat(spaces)}`);
}

function basic(user: string, password: string): string {
    const bytes = new TextEncoder().encode(`${user}:${password}`);
    return btoa(String.fromCharCode(...bytes));
}

export function toFetch(request: CurlRequest): string {
    const lines: string[] = [];
    const options: string[] = [];
    const headers = [...request.headers];
    if (request.auth)
        headers.push(["Authorization", `Basic ${basic(request.auth.user, request.auth.password)}`]);

    if (request.body.kind === "form") {
        lines.push("const form = new FormData();");
        for (const field of request.body.fields) {
            lines.push(
                field.file
                    ? `form.append(${js(field.name)}, fileInput.files[0]); // ${field.value}`
                    : `form.append(${js(field.name)}, ${js(field.value)});`,
            );
        }
        lines.push("");
    }
    if (request.method !== "GET") options.push(`method: ${js(request.method)},`);
    const sentHeaders =
        request.body.kind === "form"
            ? headers.filter(([key]) => key.toLowerCase() !== "content-type")
            : headers;
    if (sentHeaders.length) {
        options.push(
            `headers: {\n${sentHeaders.map(([key, value]) => `    ${js(key)}: ${js(value)},`).join("\n")}\n},`,
        );
    }
    if (request.body.kind === "form") options.push("body: form,");
    else if (request.body.kind === "json") {
        const value = parsedJson(request.body.text);
        options.push(
            value === undefined
                ? `body: ${js(request.body.text)},`
                : `body: JSON.stringify(${indent(JSON.stringify(value, null, 4), 0)}),`,
        );
    } else if (request.body.kind === "raw") options.push(`body: ${js(request.body.text)},`);

    const args = options.length
        ? `${js(request.url)}, {\n${options.map((option) => `    ${indent(option, 4)}`).join("\n")}\n}`
        : js(request.url);
    lines.push(`const response = await fetch(${args});`);
    lines.push("const data = await response.text();");
    return lines.join("\n") + "\n";
}

/** A JSON value as Python source. */
function python(value: unknown, level = 0): string {
    const pad = "    ".repeat(level + 1);
    const end = "    ".repeat(level);
    if (value === null) return "None";
    if (value === true) return "True";
    if (value === false) return "False";
    if (typeof value === "number") return String(value);
    if (typeof value === "string") return JSON.stringify(value);
    if (Array.isArray(value)) {
        if (value.length === 0) return "[]";
        return `[\n${value.map((item) => `${pad}${python(item, level + 1)},`).join("\n")}\n${end}]`;
    }
    const entries = Object.entries(value as Record<string, unknown>);
    if (entries.length === 0) return "{}";
    return `{\n${entries.map(([key, item]) => `${pad}${JSON.stringify(key)}: ${python(item, level + 1)},`).join("\n")}\n${end}}`;
}

export function toPython(request: CurlRequest): string {
    const args: string[] = [js(request.url)];
    const headers =
        request.body.kind === "json" || request.body.kind === "form"
            ? request.headers.filter(([key]) => key.toLowerCase() !== "content-type")
            : request.headers;
    if (headers.length) {
        args.push(`headers=${python(Object.fromEntries(headers), 1)}`);
    }
    if (request.body.kind === "json") {
        const value = parsedJson(request.body.text);
        args.push(
            value === undefined ? `data=${js(request.body.text)}` : `json=${python(value, 1)}`,
        );
    } else if (request.body.kind === "raw") {
        args.push(`data=${js(request.body.text)}`);
    } else if (request.body.kind === "form") {
        const files = request.body.fields.filter((field) => field.file);
        const fields = request.body.fields.filter((field) => !field.file);
        if (fields.length) {
            args.push(
                `data=${python(Object.fromEntries(fields.map((f) => [f.name, f.value])), 1)}`,
            );
        }
        if (files.length) {
            args.push(
                `files={\n${files.map((f) => `        ${js(f.name)}: open(${js(f.value)}, "rb"),`).join("\n")}\n    }`,
            );
        }
    }
    if (request.auth) args.push(`auth=(${js(request.auth.user)}, ${js(request.auth.password)})`);

    const method = request.method.toLowerCase();
    const call = ["get", "post", "put", "patch", "delete", "head", "options"].includes(method)
        ? `requests.${method}(`
        : `requests.request(\n    ${js(request.method)},`;
    const body = args.map((arg) => `    ${arg},`).join("\n");
    return `import requests\n\nresponse = ${call}${call.endsWith(",") ? "\n" : "\n"}${body}\n)\nprint(response.text)\n`;
}

export function convertCurl(
    command: string,
    target: Target,
): { code: string; request: CurlRequest } {
    const request = parseCurl(command);
    return { code: target === "fetch" ? toFetch(request) : toPython(request), request };
}

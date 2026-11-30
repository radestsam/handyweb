import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Tests a CSS selector on pasted HTML. The HTML is parsed with DOMParser
 * into an inert document: scripts do not run and nothing is loaded. The tool
 * also computes the specificity of each selector in the list.
 */

export interface ElementMatch {
    /** A short path such as html > body > ul > li:nth-child(2). */
    path: string;
    /** The opening tag, as HTML. */
    tag: string;
    /** The text content, cut short. */
    text: string;
}

export const MAX_MATCHES = 500;

/** Splits on commas that are not inside (), [], or quotes. */
export function splitList(selector: string): string[] {
    const parts: string[] = [];
    let depth = 0;
    let quote = "";
    let start = 0;
    for (let i = 0; i < selector.length; i++) {
        const char = selector[i] as string;
        if (quote) {
            if (char === "\\") i++;
            else if (char === quote) quote = "";
        } else if (char === '"' || char === "'") quote = char;
        else if (char === "(" || char === "[") depth++;
        else if (char === ")" || char === "]") depth--;
        else if (char === "," && depth === 0) {
            parts.push(selector.slice(start, i).trim());
            start = i + 1;
        }
    }
    parts.push(selector.slice(start).trim());
    return parts.filter(Boolean);
}

export type Specificity = [number, number, number];

function add(a: Specificity, b: Specificity): Specificity {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

function max(list: Specificity[]): Specificity {
    return list.reduce<Specificity>(
        (best, item) => (compare(item, best) > 0 ? item : best),
        [0, 0, 0],
    );
}

export function compare(a: Specificity, b: Specificity): number {
    return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

/** The specificity of one complex selector (Selectors Level 4). */
export function specificity(selector: string): Specificity {
    let total: Specificity = [0, 0, 0];
    let i = 0;
    const s = selector;
    const readArgument = (): string => {
        let depth = 1;
        const start = i;
        while (i < s.length && depth > 0) {
            if (s[i] === "(") depth++;
            else if (s[i] === ")") depth--;
            i++;
        }
        return s.slice(start, i - 1);
    };
    while (i < s.length) {
        const char = s[i] as string;
        if (char === "#") {
            total = add(total, [1, 0, 0]);
            i++;
            while (i < s.length && /[\w\-\u0080-\uFFFF\\]/.test(s[i] as string)) i++;
        } else if (char === ".") {
            total = add(total, [0, 1, 0]);
            i++;
            while (i < s.length && /[\w\-\u0080-\uFFFF\\]/.test(s[i] as string)) i++;
        } else if (char === "[") {
            total = add(total, [0, 1, 0]);
            const end = s.indexOf("]", i);
            i = end < 0 ? s.length : end + 1;
        } else if (char === ":") {
            const element = s[i + 1] === ":";
            i += element ? 2 : 1;
            const name = /^[\w-]+/.exec(s.slice(i))?.[0].toLowerCase() ?? "";
            i += name.length;
            let argument: string | null = null;
            if (s[i] === "(") {
                i++;
                argument = readArgument();
            }
            if (element || ["before", "after", "first-line", "first-letter"].includes(name)) {
                total = add(total, [0, 0, 1]);
            } else if (name === "where") {
                // :where() adds nothing.
            } else if (["is", "not", "has", "matches"].includes(name) && argument !== null) {
                total = add(total, max(splitList(argument).map(specificity)));
            } else if (
                (name === "nth-child" || name === "nth-last-child") &&
                argument &&
                /\bof\b/.test(argument)
            ) {
                const list = argument.slice(argument.search(/\bof\b/) + 2);
                total = add(add(total, [0, 1, 0]), max(splitList(list).map(specificity)));
            } else {
                total = add(total, [0, 1, 0]);
            }
        } else if (/[A-Za-z\u0080-\uFFFF]/.test(char)) {
            total = add(total, [0, 0, 1]);
            while (i < s.length && /[\w\-\u0080-\uFFFF|]/.test(s[i] as string)) i++;
        } else {
            // * , combinators, and spaces add nothing.
            i++;
        }
    }
    return total;
}

function describePath(element: Element): string {
    const parts: string[] = [];
    let current: Element | null = element;
    while (current && parts.length < 8) {
        let part = current.tagName.toLowerCase();
        if (current.id) part += `#${current.id}`;
        else {
            const parent: Element | null = current.parentElement;
            if (parent && parent.children.length > 1) {
                part += `:nth-child(${Array.from(parent.children).indexOf(current) + 1})`;
            }
        }
        parts.unshift(part);
        current = current.parentElement;
    }
    return parts.join(" > ");
}

export interface SelectorResult {
    matches: ElementMatch[];
    total: number;
    specificities: Array<{ selector: string; value: Specificity }>;
}

export function testSelector(html: string, selector: string): SelectorResult {
    const doc = new DOMParser().parseFromString(html, "text/html");
    let found: NodeListOf<Element>;
    try {
        found = doc.querySelectorAll(selector);
    } catch {
        throw new ToolFailure(
            "invalid-input",
            { fa: "گزینشگر CSS معتبر نیست.", en: "The CSS selector is not valid." },
            "selector",
        );
    }
    const matches = Array.from(found)
        .slice(0, MAX_MATCHES)
        .map((element) => {
            const clone = element.cloneNode(false) as Element;
            const outer = clone.outerHTML;
            const close = outer.lastIndexOf("</");
            const text = (element.textContent ?? "").replace(/\s+/g, " ").trim();
            return {
                path: describePath(element),
                tag: close > 0 ? outer.slice(0, close) : outer,
                text: text.length > 120 ? `${text.slice(0, 119)}…` : text,
            };
        });
    return {
        matches,
        total: found.length,
        specificities: splitList(selector).map((part) => ({
            selector: part,
            value: specificity(part),
        })),
    };
}

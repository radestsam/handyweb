import { ToolFailure } from "@handyweb/core/runtime";

/*
 * Runs an XPath 1.0 expression on an XML document with the XPath engine of
 * the browser (document.evaluate). The XML is parsed with DOMParser, which
 * does not load external entities or run anything. Namespace prefixes come
 * from the xmlns declarations of the document; the default namespace gets
 * the prefix that the user picks (default "d").
 */

export type XPathValue =
    | { kind: "nodes"; nodes: NodeResult[] }
    | { kind: "number"; value: number }
    | { kind: "string"; value: string }
    | { kind: "boolean"; value: boolean };

export interface NodeResult {
    /** element, attribute, text, comment … */
    type: string;
    /** A path such as /library/book[2]/title. */
    path: string;
    /** The XML of an element, or the value of an attribute or a text node. */
    text: string;
}

export const MAX_NODES = 1000;

function fail(fa: string, en: string, detail: string): ToolFailure {
    return new ToolFailure("invalid-input", { fa, en }, detail);
}

export function parseXml(text: string): Document {
    const doc = new DOMParser().parseFromString(text, "application/xml");
    if (doc.getElementsByTagName("parsererror")[0]) {
        throw fail("ورودی XML معتبر نیست.", "The input is not well-formed XML.", "parsererror");
    }
    return doc;
}

/** The namespace prefixes declared anywhere in the document. */
export function namespaces(doc: Document, defaultPrefix: string): Record<string, string> {
    const map: Record<string, string> = {};
    const all = doc.getElementsByTagName("*");
    for (let i = 0; i < all.length && i < 10_000; i++) {
        for (const attribute of Array.from((all[i] as Element).attributes)) {
            if (attribute.name === "xmlns") map[defaultPrefix] ??= attribute.value;
            else if (attribute.name.startsWith("xmlns:"))
                map[attribute.name.slice(6)] ??= attribute.value;
        }
    }
    return map;
}

function nodePath(node: Node): string {
    const parts: string[] = [];
    let current: Node | null = node;
    if (current.nodeType === 2) {
        const attribute = current as Attr;
        parts.unshift(`@${attribute.name}`);
        current = attribute.ownerElement;
    }
    while (current && current.nodeType !== 9) {
        if (current.nodeType === 1) {
            const element = current as Element;
            const parent = element.parentNode;
            const same = parent
                ? Array.from(parent.childNodes).filter(
                      (child) => child.nodeType === 1 && child.nodeName === element.nodeName,
                  )
                : [];
            parts.unshift(
                same.length > 1
                    ? `${element.nodeName}[${same.indexOf(element) + 1}]`
                    : element.nodeName,
            );
        } else if (current.nodeType === 3 || current.nodeType === 4) {
            parts.unshift("text()");
        } else if (current.nodeType === 8) {
            parts.unshift("comment()");
        }
        current = current.parentNode;
    }
    return `/${parts.join("/")}`;
}

const TYPES: Record<number, string> = {
    1: "element",
    2: "attribute",
    3: "text",
    4: "cdata",
    7: "processing-instruction",
    8: "comment",
    9: "document",
};

export function evaluateXPath(xml: string, expression: string, defaultPrefix = "d"): XPathValue {
    const doc = parseXml(xml);
    const map = namespaces(doc, defaultPrefix);
    const resolver = {
        lookupNamespaceURI: (prefix: string | null) => (prefix ? (map[prefix] ?? null) : null),
    };
    let result: XPathResult;
    try {
        result = doc.evaluate(expression, doc, resolver, 0 /* ANY_TYPE */, null);
    } catch (error) {
        throw fail(
            "عبارت XPath معتبر نیست.",
            "The XPath expression is not valid.",
            error instanceof Error ? error.message : "xpath",
        );
    }
    switch (result.resultType) {
        case 1:
            return { kind: "number", value: result.numberValue };
        case 2:
            return { kind: "string", value: result.stringValue };
        case 3:
            return { kind: "boolean", value: result.booleanValue };
        default: {
            const nodes: NodeResult[] = [];
            const serializer = new XMLSerializer();
            for (
                let node = result.iterateNext();
                node && nodes.length < MAX_NODES;
                node = result.iterateNext()
            ) {
                nodes.push({
                    type: TYPES[node.nodeType] ?? "node",
                    path: nodePath(node),
                    text:
                        node.nodeType === 1 || node.nodeType === 9
                            ? serializer.serializeToString(node)
                            : (node.nodeValue ?? ""),
                });
            }
            return { kind: "nodes", nodes };
        }
    }
}

/** One text for the result, for copying. */
export function resultText(value: XPathValue): string {
    if (value.kind === "nodes") return value.nodes.map((node) => node.text).join("\n");
    return String(value.value);
}

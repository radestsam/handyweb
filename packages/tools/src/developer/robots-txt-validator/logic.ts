/*
 * Reads a robots.txt file, reports problems by line, and tests paths against
 * the rules for one crawler. The rules follow RFC 9309: the group that names
 * the crawler wins over the `*` group, the longest matching pattern wins, and
 * Allow wins a tie. The tool does not know how a given search engine reads an
 * unusual file.
 */

export type IssueCode =
    | "empty"
    | "too-large"
    | "missing-colon"
    | "unknown-directive"
    | "rule-before-agent"
    | "bad-path"
    | "bad-delay"
    | "sitemap-relative"
    | "agent-empty";

export interface Issue {
    line: number;
    code: IssueCode;
}

export interface Rule {
    kind: "allow" | "disallow";
    pattern: string;
    line: number;
}

export interface Group {
    agents: string[];
    rules: Rule[];
    crawlDelay: string | null;
}

export interface Parsed {
    groups: Group[];
    sitemaps: string[];
    issues: Issue[];
}

export interface PathResult {
    path: string;
    allowed: boolean;
    /** The agent token of the group that applies, or null when no group applies. */
    group: string | null;
    rule: Rule | null;
}

/** Google reads the first 500 KiB of a robots.txt file and ignores the rest. */
export const MAX_BYTES = 500 * 1024;

const KNOWN = new Set(["user-agent", "allow", "disallow", "sitemap", "crawl-delay", "host"]);

export function parseRobots(input: string): Parsed {
    const text = input.replace(/^﻿/, "");
    const parsed: Parsed = { groups: [], sitemaps: [], issues: [] };
    if (text.trim() === "") {
        parsed.issues.push({ line: 0, code: "empty" });
        return parsed;
    }
    if (new TextEncoder().encode(text).length > MAX_BYTES)
        parsed.issues.push({ line: 0, code: "too-large" });

    let current: Group | null = null;
    // A group is still collecting User-agent lines until the first rule.
    let collecting = false;
    text.split(/\r\n|\r|\n/).forEach((raw, index) => {
        const line = index + 1;
        const content = raw.replace(/#.*$/, "").trim();
        if (content === "") return;
        const colon = content.indexOf(":");
        if (colon < 0) {
            parsed.issues.push({ line, code: "missing-colon" });
            return;
        }
        const name = content.slice(0, colon).trim().toLowerCase();
        const value = content.slice(colon + 1).trim();
        if (!KNOWN.has(name)) {
            parsed.issues.push({ line, code: "unknown-directive" });
            return;
        }
        if (name === "user-agent") {
            if (value === "") {
                parsed.issues.push({ line, code: "agent-empty" });
                return;
            }
            if (!current || !collecting) {
                current = { agents: [], rules: [], crawlDelay: null };
                parsed.groups.push(current);
            }
            collecting = true;
            current.agents.push(value);
        } else if (name === "sitemap") {
            if (!/^https?:\/\//i.test(value))
                parsed.issues.push({ line, code: "sitemap-relative" });
            parsed.sitemaps.push(value);
        } else if (name === "host") {
            // Host is a legacy directive of one search engine. It has no rule effect.
        } else {
            if (!current) {
                parsed.issues.push({ line, code: "rule-before-agent" });
                return;
            }
            collecting = false;
            if (name === "crawl-delay") {
                if (!/^\d+(\.\d+)?$/.test(value)) parsed.issues.push({ line, code: "bad-delay" });
                current.crawlDelay = value;
            } else {
                if (value !== "" && !/^[/*]/.test(value))
                    parsed.issues.push({ line, code: "bad-path" });
                current.rules.push({ kind: name as "allow" | "disallow", pattern: value, line });
            }
        }
    });
    return parsed;
}

function patternToRegExp(pattern: string): RegExp {
    const anchored = pattern.endsWith("$");
    const body = anchored ? pattern.slice(0, -1) : pattern;
    const source = body
        .split("*")
        .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, "\\$&"))
        .join(".*");
    return new RegExp(`^${source}${anchored ? "$" : ""}`);
}

/** The agent token of a group that applies to the crawler, longest match first. */
function pickGroups(groups: Group[], agent: string): { token: string; groups: Group[] } | null {
    const name = agent.trim().toLowerCase();
    let best = "";
    for (const group of groups)
        for (const token of group.agents) {
            const lower = token.toLowerCase();
            if (lower !== "*" && name.includes(lower) && lower.length > best.length) best = lower;
        }
    const token = best !== "" ? best : "*";
    const matched = groups.filter((group) =>
        group.agents.some((item) => item.toLowerCase() === token),
    );
    return matched.length > 0 ? { token, groups: matched } : null;
}

export function testPath(parsed: Parsed, agent: string, rawPath: string): PathResult {
    const path = rawPath.trim().startsWith("/") ? rawPath.trim() : `/${rawPath.trim()}`;
    const picked = pickGroups(parsed.groups, agent);
    if (!picked) return { path, allowed: true, group: null, rule: null };
    let best: Rule | null = null;
    for (const group of picked.groups)
        for (const rule of group.rules) {
            // An empty Disallow value allows everything, so it never matches.
            if (rule.pattern === "" || !patternToRegExp(rule.pattern).test(path)) continue;
            if (
                !best ||
                rule.pattern.length > best.pattern.length ||
                (rule.pattern.length === best.pattern.length && rule.kind === "allow")
            )
                best = rule;
        }
    return {
        path,
        allowed: best === null || best.kind === "allow",
        group: picked.token,
        rule: best,
    };
}

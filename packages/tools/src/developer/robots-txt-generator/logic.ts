/*
 * Builds a robots.txt file from groups of rules. Each group names one or more
 * crawlers (User-agent) and lists the paths they may or may not fetch. The
 * file is advice for crawlers that follow it. It does not hide or protect a
 * page.
 */

export interface RobotsGroup {
    /** Crawler names, one per line or separated by commas. */
    agents: string;
    /** Allowed paths, one per line. */
    allow: string;
    /** Blocked paths, one per line. */
    disallow: string;
    /** Seconds between requests. Empty for none. */
    crawlDelay: string;
}

export interface RobotsSpec {
    groups: RobotsGroup[];
    /** Sitemap URLs, one per line. */
    sitemaps: string;
}

export type Warning =
    "no-agent" | "bad-path" | "bad-delay" | "delay-ignored" | "blocks-all" | "sitemap-relative";

export type PresetId = "allow-all" | "block-all" | "block-ai";

/** Crawlers that collect text to train or feed AI products. */
export const AI_CRAWLERS: readonly string[] = [
    "GPTBot",
    "ClaudeBot",
    "CCBot",
    "Google-Extended",
    "PerplexityBot",
    "Bytespider",
];

export const emptyGroup = (): RobotsGroup => ({
    agents: "*",
    allow: "",
    disallow: "",
    crawlDelay: "",
});

export function preset(id: PresetId): RobotsSpec {
    if (id === "block-all") return { groups: [{ ...emptyGroup(), disallow: "/" }], sitemaps: "" };
    if (id === "block-ai")
        return {
            groups: [
                { ...emptyGroup(), agents: AI_CRAWLERS.join("\n"), disallow: "/" },
                emptyGroup(),
            ],
            sitemaps: "",
        };
    return { groups: [emptyGroup()], sitemaps: "" };
}

function lines(text: string): string[] {
    return text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line !== "");
}

function agentList(text: string): string[] {
    return text
        .split(/[\r\n,]+/)
        .map((agent) => agent.trim())
        .filter((agent) => agent !== "");
}

const PATH = /^(\/|\*)/;
const ABSOLUTE = /^https?:\/\//i;
const DELAY = /^\d+(\.\d+)?$/;

export function checkRobots(spec: RobotsSpec): Warning[] {
    const found = new Set<Warning>();
    for (const group of spec.groups) {
        const agents = agentList(group.agents);
        if (agents.length === 0) found.add("no-agent");
        for (const path of [...lines(group.allow), ...lines(group.disallow)])
            if (!PATH.test(path)) found.add("bad-path");
        const delay = group.crawlDelay.trim();
        if (delay !== "") {
            if (!DELAY.test(delay)) found.add("bad-delay");
            else found.add("delay-ignored");
        }
        if (
            agents.includes("*") &&
            lines(group.disallow).includes("/") &&
            lines(group.allow).length === 0
        )
            found.add("blocks-all");
    }
    for (const url of lines(spec.sitemaps)) if (!ABSOLUTE.test(url)) found.add("sitemap-relative");
    return [...found];
}

export function buildRobots(spec: RobotsSpec): string {
    const blocks: string[] = [];
    for (const group of spec.groups) {
        const agents = agentList(group.agents);
        if (agents.length === 0) continue;
        const out = agents.map((agent) => `User-agent: ${agent}`);
        const allow = lines(group.allow);
        const disallow = lines(group.disallow);
        // An empty Disallow value means that the crawler may fetch every path.
        if (allow.length === 0 && disallow.length === 0) out.push("Disallow:");
        for (const path of allow) out.push(`Allow: ${path}`);
        for (const path of disallow) out.push(`Disallow: ${path}`);
        const delay = group.crawlDelay.trim();
        if (DELAY.test(delay)) out.push(`Crawl-delay: ${delay}`);
        blocks.push(out.join("\n"));
    }
    const sitemaps = lines(spec.sitemaps).map((url) => `Sitemap: ${url}`);
    if (sitemaps.length > 0) blocks.push(sitemaps.join("\n"));
    return blocks.length === 0 ? "" : blocks.join("\n\n") + "\n";
}

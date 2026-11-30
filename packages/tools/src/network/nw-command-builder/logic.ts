/**
 * Build a command line for `nw`, the network diagnostic tool from nwrk.ir.
 * This code only makes text. It never runs a command and never sends data.
 */

export type NwCheck =
    | "diagnose"
    | "doctor"
    | "dns"
    | "tcp"
    | "tls"
    | "http"
    | "trace"
    | "interference"
    | "network"
    | "reach";

export const NW_CHECKS: readonly NwCheck[] = [
    "diagnose",
    "doctor",
    "dns",
    "tcp",
    "tls",
    "http",
    "trace",
    "interference",
    "network",
    "reach",
];

export type Profile = "quick" | "standard" | "deep";
export type Region = "" | "global" | "ir" | "ru" | "tr" | "cn";
export type TraceMethod = "auto" | "icmp" | "tcp";
export type HttpMethod = "GET" | "HEAD";
export type ReachPreset = "" | "dev" | "work";

export interface NwOptions {
    check: NwCheck;
    /** A host, `host:port`, or URL. Use one target per line for `reach`. */
    target: string;
    /** One resolver per line. */
    resolvers: string;
    profile: Profile;
    region: Region;
    control: string;
    traceMethod: TraceMethod;
    port: string;
    httpMethod: HttpMethod;
    maxRedirects: string;
    reachPreset: ReachPreset;
    json: boolean;
    quiet: boolean;
}

export const DEFAULT_OPTIONS: NwOptions = {
    check: "diagnose",
    target: "",
    resolvers: "",
    profile: "standard",
    region: "",
    control: "",
    traceMethod: "auto",
    port: "",
    httpMethod: "GET",
    maxRedirects: "",
    reachPreset: "",
    json: false,
    quiet: false,
};

/** A problem the user can fix. `code` is the key of a message in `i18n.ts`. */
export type IssueCode =
    | "target-missing"
    | "target-bad"
    | "target-port-missing"
    | "target-url-needed"
    | "resolver-bad"
    | "control-bad"
    | "port-bad"
    | "redirects-bad";

export interface Issue {
    code: IssueCode;
    /** The text that caused the issue. */
    value?: string;
}

export interface Built {
    /** The command line, or an empty string when an issue blocks it. */
    command: string;
    issues: Issue[];
    /** The check needs root or a raised privilege to show every hop. */
    needsRoot: boolean;
}

/** What each check accepts. Used by the UI to show only the fields that apply. */
export const CHECK_FIELDS: Record<
    NwCheck,
    {
        target: "none" | "host" | "any" | "hostport" | "tlstarget" | "url" | "list";
        resolver: boolean;
        profile: boolean;
        region: boolean;
        control: boolean;
        traceOptions: boolean;
        httpOptions: boolean;
        reachPreset: boolean;
    }
> = {
    diagnose: {
        target: "any",
        resolver: true,
        profile: true,
        region: false,
        control: false,
        traceOptions: false,
        httpOptions: false,
        reachPreset: false,
    },
    doctor: {
        target: "none",
        resolver: true,
        profile: false,
        region: true,
        control: false,
        traceOptions: false,
        httpOptions: false,
        reachPreset: false,
    },
    dns: {
        target: "host",
        resolver: true,
        profile: false,
        region: false,
        control: false,
        traceOptions: false,
        httpOptions: false,
        reachPreset: false,
    },
    tcp: {
        target: "hostport",
        resolver: false,
        profile: false,
        region: false,
        control: false,
        traceOptions: false,
        httpOptions: false,
        reachPreset: false,
    },
    tls: {
        target: "tlstarget",
        resolver: false,
        profile: false,
        region: false,
        control: false,
        traceOptions: false,
        httpOptions: false,
        reachPreset: false,
    },
    http: {
        target: "url",
        resolver: false,
        profile: false,
        region: false,
        control: false,
        traceOptions: false,
        httpOptions: true,
        reachPreset: false,
    },
    trace: {
        target: "host",
        resolver: false,
        profile: false,
        region: false,
        control: false,
        traceOptions: true,
        httpOptions: false,
        reachPreset: false,
    },
    interference: {
        target: "host",
        resolver: true,
        profile: false,
        region: false,
        control: true,
        traceOptions: false,
        httpOptions: false,
        reachPreset: false,
    },
    network: {
        target: "none",
        resolver: false,
        profile: false,
        region: false,
        control: false,
        traceOptions: false,
        httpOptions: false,
        reachPreset: false,
    },
    reach: {
        target: "list",
        resolver: false,
        profile: false,
        region: false,
        control: false,
        traceOptions: false,
        httpOptions: false,
        reachPreset: true,
    },
};

const WORDS: Record<NwCheck, string> = {
    diagnose: "diagnose",
    doctor: "doctor",
    dns: "test dns",
    tcp: "test tcp",
    tls: "test tls",
    http: "test http",
    trace: "path trace",
    interference: "security interference",
    network: "network show",
    reach: "reach",
};

/** Characters that need no quotes in a POSIX shell or in PowerShell. */
const SAFE = /^[A-Za-z0-9._:/@%+=,~-]+$/;
/** A host name, an IPv4 address, or an IPv6 address in brackets. */
const HOST = /^(\[[0-9A-Fa-f:.]+\]|[A-Za-z0-9]([A-Za-z0-9._-]*[A-Za-z0-9])?)$/;

/** Wrap a value in single quotes when a shell would read it as more than one word. */
export function quote(value: string): string {
    return SAFE.test(value) ? value : `'${value}'`;
}

/** No control character, no single quote: single quotes cannot hold one. */
function plain(value: string): boolean {
    return !/[\u0000-\u001f\u007f']/.test(value);
}

function splitHostPort(value: string): { host: string; port: string } | null {
    const bracket = /^(\[[0-9A-Fa-f:.]+\])(?::(\d+))?$/.exec(value);
    if (bracket) return { host: bracket[1] ?? "", port: bracket[2] ?? "" };
    const at = value.lastIndexOf(":");
    if (at === -1) return { host: value, port: "" };
    return { host: value.slice(0, at), port: value.slice(at + 1) };
}

function validPort(port: string): boolean {
    return /^\d{1,5}$/.test(port) && Number(port) >= 1 && Number(port) <= 65535;
}

function validHost(host: string): boolean {
    return host.length <= 253 && HOST.test(host);
}

/** Check `host`, `host:port`, or `[v6]:port` against a port rule. */
function hostPortOk(value: string, port: "none" | "optional" | "required"): boolean {
    if (!plain(value)) return false;
    const split = splitHostPort(value);
    if (!split || !validHost(split.host)) return false;
    if (value.includes(":") && split.port === "" && !value.startsWith("[")) return false;
    if (port === "none") return split.port === "" && !/:$/.test(value);
    if (port === "required") return validPort(split.port);
    return split.port === "" || validPort(split.port);
}

function validUrl(value: string): boolean {
    if (!plain(value) || /\s/.test(value)) return false;
    try {
        const url = new URL(value);
        return (url.protocol === "http:" || url.protocol === "https:") && url.hostname !== "";
    } catch {
        return false;
    }
}

/** A resolver is `host[:port]`, or `tcp://`, `tls://`, or `https://` followed by that. */
function validResolver(value: string): boolean {
    if (!plain(value) || /\s/.test(value)) return false;
    const match = /^(?:(tcp|tls|https):\/\/)?([^/]+)(\/[^\s]*)?$/.exec(value);
    if (!match) return false;
    if (match[3] && match[1] !== "https") return false;
    const parts = splitHostPort(match[2] ?? "");
    if (!parts || !validHost(parts.host)) return false;
    return parts.port === "" || validPort(parts.port);
}

function lines(text: string): string[] {
    return text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line !== "");
}

export function buildCommand(options: NwOptions): Built {
    const fields = CHECK_FIELDS[options.check];
    const issues: Issue[] = [];
    const parts: string[] = ["nw", WORDS[options.check]];
    const targets = fields.target === "list" ? lines(options.target) : [options.target.trim()];
    const target = targets[0] ?? "";

    if (fields.target === "any") {
        // `diagnose` takes a host, a `host:port`, or a URL.
        if (target === "") issues.push({ code: "target-missing" });
        else if (/^https?:\/\//i.test(target)) {
            if (validUrl(target)) parts.push(quote(target));
            else issues.push({ code: "target-url-needed", value: target });
        } else if (hostPortOk(target, "optional")) parts.push(quote(target));
        else issues.push({ code: "target-bad", value: target });
    } else if (
        fields.target === "host" ||
        fields.target === "hostport" ||
        fields.target === "tlstarget"
    ) {
        const rule =
            fields.target === "host"
                ? "none"
                : fields.target === "hostport"
                  ? "required"
                  : "optional";
        if (target === "") issues.push({ code: "target-missing" });
        else if (hostPortOk(target, rule)) parts.push(quote(target));
        else if (rule === "required" && hostPortOk(target, "none"))
            issues.push({ code: "target-port-missing", value: target });
        else issues.push({ code: "target-bad", value: target });
    } else if (fields.target === "url") {
        if (target === "") issues.push({ code: "target-missing" });
        else if (!validUrl(target)) issues.push({ code: "target-url-needed", value: target });
        else parts.push(quote(target));
    } else if (fields.target === "list") {
        // `reach` also runs with no target: it then uses a preset.
        for (const item of targets) {
            if (hostPortOk(item, "optional")) parts.push(quote(item));
            else issues.push({ code: "target-bad", value: item });
        }
    }

    if (fields.resolver) {
        for (const resolver of lines(options.resolvers)) {
            if (validResolver(resolver)) parts.push("--resolver", quote(resolver));
            else issues.push({ code: "resolver-bad", value: resolver });
        }
    }
    if (fields.profile && options.profile !== "standard") parts.push("--profile", options.profile);
    if (fields.region && options.region !== "") parts.push("--region", options.region);
    if (fields.control && options.control.trim() !== "") {
        const control = options.control.trim();
        if (hostPortOk(control, "none")) parts.push("--control", quote(control));
        else issues.push({ code: "control-bad", value: control });
    }
    if (fields.traceOptions) {
        if (options.traceMethod !== "auto") parts.push("--method", options.traceMethod);
        if (options.port.trim() !== "") {
            if (validPort(options.port.trim())) parts.push("--port", options.port.trim());
            else issues.push({ code: "port-bad", value: options.port });
        }
    }
    if (fields.httpOptions) {
        if (options.httpMethod !== "GET") parts.push("--method", options.httpMethod);
        const redirects = options.maxRedirects.trim();
        if (redirects !== "") {
            if (/^\d{1,2}$/.test(redirects) && Number(redirects) >= 1 && Number(redirects) <= 50)
                parts.push("--max-redirects", redirects);
            else issues.push({ code: "redirects-bad", value: options.maxRedirects });
        }
    }
    if (fields.reachPreset && options.reachPreset !== "")
        parts.push("--preset", options.reachPreset);
    if (options.json) parts.push("--output", "json");
    if (options.quiet) parts.push("--quiet");

    const needsRoot = options.check === "trace" && options.traceMethod !== "tcp";
    if (issues.length > 0) return { command: "", issues, needsRoot };
    return { command: parts.join(" "), issues, needsRoot };
}

/** The `go install` line from the nwrk.ir install page. */
export const GO_INSTALL = "go install github.com/radestsam/nwrk/cmd/nw@latest";

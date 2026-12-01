import { describe, expect, it } from "vitest";
import { buildCommand, DEFAULT_OPTIONS, quote, type NwOptions } from "./logic";

const make = (patch: Partial<NwOptions>) => buildCommand({ ...DEFAULT_OPTIONS, ...patch });

describe("nw command builder", () => {
    it("builds diagnose with a host, a port, or a URL", () => {
        expect(make({ target: "example.com" }).command).toBe("nw diagnose example.com");
        expect(make({ target: "example.com:8443" }).command).toBe("nw diagnose example.com:8443");
        expect(make({ target: "https://example.com/health", profile: "deep" }).command).toBe(
            "nw diagnose https://example.com/health --profile deep",
        );
    });

    it("quotes a URL that a shell would split", () => {
        expect(make({ target: "https://example.com/a?b=1&c=2" }).command).toBe(
            "nw diagnose 'https://example.com/a?b=1&c=2'",
        );
        expect(quote("a b")).toBe("'a b'");
        expect(quote("example.com")).toBe("example.com");
    });

    it("adds each resolver in order", () => {
        const built = make({
            check: "dns",
            target: "example.com",
            resolvers: "1.1.1.1\ntls://9.9.9.9\nhttps://dns.google/dns-query\n",
        });
        expect(built.command).toBe(
            "nw test dns example.com --resolver 1.1.1.1 --resolver tls://9.9.9.9 --resolver https://dns.google/dns-query",
        );
    });

    it("rejects a resolver that is not a host", () => {
        const built = make({ check: "dns", target: "example.com", resolvers: "1.1.1.1; rm -rf /" });
        expect(built.command).toBe("");
        expect(built.issues).toEqual([{ code: "resolver-bad", value: "1.1.1.1; rm -rf /" }]);
    });

    it("rejects a path on a resolver that is not DoH", () => {
        expect(
            make({ check: "dns", target: "a.com", resolvers: "tls://9.9.9.9/x" }).issues,
        ).toHaveLength(1);
    });

    it("needs a target, and a port for test tcp", () => {
        expect(make({ target: "" }).issues).toEqual([{ code: "target-missing" }]);
        expect(make({ check: "tcp", target: "example.com" }).issues).toEqual([
            { code: "target-port-missing", value: "example.com" },
        ]);
        expect(make({ check: "tcp", target: "example.com:443" }).command).toBe(
            "nw test tcp example.com:443",
        );
    });

    it("takes an optional port for test tls and none for test dns", () => {
        expect(make({ check: "tls", target: "example.com" }).command).toBe(
            "nw test tls example.com",
        );
        expect(make({ check: "tls", target: "example.com:8443" }).command).toBe(
            "nw test tls example.com:8443",
        );
        expect(make({ check: "dns", target: "example.com:53" }).issues).toHaveLength(1);
    });

    it("needs an http or https URL for test http", () => {
        expect(make({ check: "http", target: "example.com" }).issues[0]?.code).toBe(
            "target-url-needed",
        );
        expect(
            make({
                check: "http",
                target: "https://example.com",
                httpMethod: "HEAD",
                maxRedirects: "5",
            }).command,
        ).toBe("nw test http https://example.com --method HEAD --max-redirects 5");
        expect(
            make({ check: "http", target: "https://example.com", maxRedirects: "51" }).issues[0]
                ?.code,
        ).toBe("redirects-bad");
    });

    it("builds doctor with a region and no target", () => {
        expect(make({ check: "doctor", region: "ir" }).command).toBe("nw doctor --region ir");
        expect(make({ check: "doctor", target: "ignored" }).command).toBe("nw doctor");
    });

    it("builds a trace and flags that it needs root", () => {
        const built = make({ check: "trace", target: "example.com" });
        expect(built.command).toBe("nw path trace example.com");
        expect(built.needsRoot).toBe(true);
        const tcp = make({
            check: "trace",
            target: "example.com",
            traceMethod: "tcp",
            port: "443",
        });
        expect(tcp.command).toBe("nw path trace example.com --method tcp --port 443");
        expect(tcp.needsRoot).toBe(false);
        expect(make({ check: "trace", target: "example.com", port: "70000" }).issues[0]?.code).toBe(
            "port-bad",
        );
    });

    it("builds the interference check with a control host", () => {
        expect(
            make({
                check: "interference",
                target: "example.com",
                resolvers: "tls://9.9.9.9",
                control: "www.example.net",
            }).command,
        ).toBe(
            "nw security interference example.com --resolver tls://9.9.9.9 --control www.example.net",
        );
    });

    it("builds network show and reach", () => {
        expect(make({ check: "network" }).command).toBe("nw network show");
        expect(make({ check: "reach" }).command).toBe("nw reach");
        expect(
            make({ check: "reach", target: "github.com\nproxy.golang.org", reachPreset: "work" })
                .command,
        ).toBe("nw reach github.com proxy.golang.org --preset work");
    });

    it("adds the output flags last", () => {
        expect(make({ target: "example.com", json: true, quiet: true }).command).toBe(
            "nw diagnose example.com --output json --quiet",
        );
    });

    it("rejects a single quote and shell characters in a target", () => {
        for (const target of ["a.com;ls", "a.com'b", "a.com\nb.com", "$(id)", "a b.com"])
            expect(make({ target }).command).toBe("");
    });

    it("accepts an IPv6 address in brackets", () => {
        expect(make({ check: "tcp", target: "[2001:db8::1]:443" }).command).toBe(
            "nw test tcp '[2001:db8::1]:443'",
        );
    });
});

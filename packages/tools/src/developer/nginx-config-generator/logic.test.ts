import { describe, expect, it } from "vitest";
import { buildNginx, type NginxSpec } from "./logic";

const base: NginxSpec = {
    mode: "static",
    domain: "handyweb.ir",
    www: false,
    root: "",
    upstream: "",
    https: false,
    gzip: false,
    cache: false,
    headers: false,
    bodySize: "",
};

describe("buildNginx", () => {
    it("writes a plain static site", () => {
        expect(buildNginx(base)).toBe(`server {
    listen 80;
    listen [::]:80;
    server_name handyweb.ir;

    root /var/www/handyweb.ir;
    index index.html;

    location / {
        try_files $uri $uri/ =404;
    }
}
`);
    });

    it("writes HTTPS with redirects for http and www", () => {
        const text = buildNginx({ ...base, https: true, www: true });
        expect(text.match(/server \{/g)).toHaveLength(3);
        expect(text).toContain(
            "server_name handyweb.ir www.handyweb.ir;\n    return 301 https://handyweb.ir$request_uri;",
        );
        expect(text).toContain("server_name www.handyweb.ir;");
        expect(text).toContain("ssl_certificate /etc/letsencrypt/live/handyweb.ir/fullchain.pem;");
        expect(text).toContain('add_header Strict-Transport-Security "max-age=31536000" always;');
    });

    it("writes an SPA fallback, caching, gzip, headers, and an upload limit", () => {
        const text = buildNginx({
            ...base,
            mode: "spa",
            gzip: true,
            cache: true,
            headers: true,
            bodySize: "20",
        });
        expect(text).toContain("try_files $uri $uri/ /index.html;");
        expect(text).toContain("expires 30d;");
        expect(text).toContain("gzip on;");
        expect(text).toContain('add_header X-Content-Type-Options "nosniff" always;');
        expect(text).toContain("client_max_body_size 20m;");
        // The cache location repeats the headers, because its add_header hides the server ones.
        expect(text.split("location ~*")[1]).toContain(
            'add_header X-Content-Type-Options "nosniff" always;',
        );
    });

    it("writes a reverse proxy without root", () => {
        const text = buildNginx({ ...base, mode: "proxy", upstream: "http://127.0.0.1:8080" });
        expect(text).toContain("proxy_pass http://127.0.0.1:8080;");
        expect(text).toContain("proxy_set_header X-Forwarded-Proto $scheme;");
        expect(text).not.toContain("root ");
    });
});

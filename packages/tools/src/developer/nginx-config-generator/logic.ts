/*
 * Writes an nginx server configuration for a static site, a single-page app,
 * or a reverse proxy, with optional HTTPS, redirects, compression, caching,
 * and security headers. The certificate paths are the ones that certbot uses.
 */

export type Mode = "static" | "spa" | "proxy";

export interface NginxSpec {
    mode: Mode;
    domain: string;
    /** Also answer for www.domain, and redirect it to the main name. */
    www: boolean;
    root: string;
    /** The upstream for proxy mode, for example http://127.0.0.1:3000. */
    upstream: string;
    https: boolean;
    gzip: boolean;
    cache: boolean;
    headers: boolean;
    /** Upload limit in megabytes; empty for the nginx default (1 MB). */
    bodySize: string;
}

const SECURITY_HEADERS = [
    'add_header X-Content-Type-Options "nosniff" always;',
    'add_header Referrer-Policy "strict-origin-when-cross-origin" always;',
    'add_header X-Frame-Options "SAMEORIGIN" always;',
];

function block(lines: string[], level: number): string {
    const pad = "    ".repeat(level);
    return lines.map((line) => (line === "" ? "" : `${pad}${line}`)).join("\n");
}

const HSTS = 'add_header Strict-Transport-Security "max-age=31536000" always;';

/** The add_header lines of the server block. */
function inherited(spec: NginxSpec): string[] {
    return [...(spec.https ? [HSTS] : []), ...(spec.headers ? SECURITY_HEADERS : [])];
}

function location(spec: NginxSpec): string[] {
    if (spec.mode === "proxy") {
        const upstream = spec.upstream.trim() || "http://127.0.0.1:3000";
        return [
            "location / {",
            `    proxy_pass ${upstream};`,
            "    proxy_http_version 1.1;",
            "    proxy_set_header Host $host;",
            "    proxy_set_header X-Real-IP $remote_addr;",
            "    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;",
            "    proxy_set_header X-Forwarded-Proto $scheme;",
            "    proxy_set_header Upgrade $http_upgrade;",
            '    proxy_set_header Connection "upgrade";',
            "}",
        ];
    }
    const lines = [
        "location / {",
        spec.mode === "spa"
            ? "    try_files $uri $uri/ /index.html;"
            : "    try_files $uri $uri/ =404;",
        "}",
    ];
    if (spec.cache) {
        lines.push(
            "",
            "location ~* \\.(?:css|js|mjs|png|jpe?g|gif|webp|avif|svg|ico|woff2?)$ {",
            "    expires 30d;",
            '    add_header Cache-Control "public, max-age=2592000";',
            // An add_header here hides the server-level ones, so they are repeated.
            ...inherited(spec).map((line) => `    ${line}`),
            "    access_log off;",
            "}",
        );
    }
    return lines;
}

export function buildNginx(spec: NginxSpec): string {
    const domain = spec.domain.trim() || "example.com";
    const names = spec.www ? `${domain} www.${domain}` : domain;
    const blocks: string[] = [];

    if (spec.https) {
        blocks.push(
            [
                "server {",
                "    listen 80;",
                "    listen [::]:80;",
                `    server_name ${names};`,
                `    return 301 https://${domain}$request_uri;`,
                "}",
            ].join("\n"),
        );
        if (spec.www) {
            blocks.push(
                [
                    "server {",
                    "    listen 443 ssl;",
                    "    listen [::]:443 ssl;",
                    "    http2 on;",
                    `    server_name www.${domain};`,
                    `    ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;`,
                    `    ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;`,
                    `    return 301 https://${domain}$request_uri;`,
                    "}",
                ].join("\n"),
            );
        }
    }

    const main: string[] = [];
    if (spec.https) {
        main.push(
            "listen 443 ssl;",
            "listen [::]:443 ssl;",
            "http2 on;",
            `server_name ${domain};`,
            "",
            `ssl_certificate /etc/letsencrypt/live/${domain}/fullchain.pem;`,
            `ssl_certificate_key /etc/letsencrypt/live/${domain}/privkey.pem;`,
            "ssl_protocols TLSv1.2 TLSv1.3;",
            HSTS,
        );
    } else {
        main.push("listen 80;", "listen [::]:80;", `server_name ${names};`);
    }
    if (spec.mode !== "proxy")
        main.push("", `root ${spec.root.trim() || `/var/www/${domain}`};`, "index index.html;");
    if (/^\d+$/.test(spec.bodySize.trim()))
        main.push(`client_max_body_size ${spec.bodySize.trim()}m;`);
    if (spec.gzip) {
        main.push(
            "",
            "gzip on;",
            "gzip_vary on;",
            "gzip_min_length 1024;",
            "gzip_types text/plain text/css application/javascript application/json image/svg+xml;",
        );
    }
    if (spec.headers) main.push("", ...SECURITY_HEADERS);
    main.push("", ...location(spec));
    blocks.push(`server {\n${block(main, 1)}\n}`);
    return `${blocks.join("\n\n")}\n`;
}

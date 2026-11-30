/*
 * Google Analytics for the whole site. The ID decides the loader:
 *   GTM-…  Google Tag Manager (configure GA4 inside the container)
 *   G-…    GA4 directly with gtag.js
 * The tag does not load in automated browsers (navigator.webdriver), so CI
 * and the tests send no visits. It reads only the page URL and title that
 * Google sends by default. Do not add tags in Tag Manager that read page
 * content: tool input must never leave the device.
 */
export const ANALYTICS_ID = "GTM-W5DBZW6Q";

/** The inline script that loads the tag. Its hash goes into the CSP at build time. */
export function analyticsSnippet(id: string = ANALYTICS_ID): string {
    if (!/^(GTM|G)-[A-Z0-9]+$/.test(id)) throw new Error(`Bad analytics ID: ${id}`);
    const gtm = id.startsWith("GTM-");
    const src = gtm
        ? `https://www.googletagmanager.com/gtm.js?id=${id}`
        : `https://www.googletagmanager.com/gtag/js?id=${id}`;
    const setup = gtm
        ? `window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });`
        : `window.gtag = function () { window.dataLayer.push(arguments); };\n    window.gtag("js", new Date());\n    window.gtag("config", "${id}");`;
    return `(function () {
    if (navigator.webdriver) return;
    window.dataLayer = window.dataLayer || [];
    ${setup}
    var script = document.createElement("script");
    script.async = true;
    script.src = "${src}";
    document.head.appendChild(script);
})();`;
}

/** The hosts that the tag loads from and sends to, for the CSP. */
export const ANALYTICS_HOSTS = {
    script: ["https://www.googletagmanager.com"],
    connect: [
        "https://*.google-analytics.com",
        "https://*.analytics.google.com",
        "https://www.googletagmanager.com",
    ],
    img: ["https://*.google-analytics.com", "https://www.googletagmanager.com"],
};

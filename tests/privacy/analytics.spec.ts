import { catalog } from "@handyweb/tools/catalog";
import { expect, expectNoLeak, test } from "../support/privacy";

// The analytics tag does not load in automated browsers, so the other tests
// send no visits. This test turns it on, answers Google's hosts locally, and
// checks that no tool input or output reaches them.
test.describe("analytics", () => {
    test.beforeEach(async ({ page }) => {
        await page.addInitScript(() => {
            Object.defineProperty(Navigator.prototype, "webdriver", { get: () => false });
        });
        await page.route(
            /googletagmanager\.com|google-analytics\.com|analytics\.google\.com/,
            (route) => route.fulfill({ status: 200, contentType: "text/javascript", body: "" }),
        );
    });

    for (const id of ["base64", "json-formatter", "jwt-decoder"]) {
        test(`${id} sends no tool data to analytics`, async ({ page, requests, baseURL }) => {
            const tool = catalog.find((item) => item.id === id);
            await page.goto(`/en/tools/${id}/`);
            await page.locator("[data-tool-ready]").waitFor();
            await page
                .locator("[data-tool-input]")
                .first()
                .fill(tool?.example as string);
            const output = await page.locator("[data-tool-output]").first().inputValue();
            await page.waitForLoadState("networkidle");
            expect(requests.some((request) => request.url.includes("googletagmanager.com"))).toBe(
                true,
            );
            expectNoLeak(
                requests,
                new URL(baseURL as string).origin,
                [tool?.example as string, output],
                {
                    allowAnalytics: true,
                },
            );
        });
    }
});

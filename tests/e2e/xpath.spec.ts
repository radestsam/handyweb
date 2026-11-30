import { expect, test } from "@playwright/test";

// jsdom has no namespace support in XPath, so this browser test covers the
// namespace prefixes of the xpath-tester tool.
test("xpath-tester reads namespace prefixes", async ({ page }) => {
    await page.goto("/en/tools/xpath-tester/");
    await page.locator("[data-tool-ready]").waitFor();
    await page
        .locator("[data-tool-input]")
        .fill(
            '<feed xmlns="http://www.w3.org/2005/Atom" xmlns:media="http://search.yahoo.com/mrss/"><entry><title>A</title><media:thumbnail url="x.jpg"/></entry></feed>',
        );
    await page.locator("[data-tool-xpath]").fill("//d:entry/d:title/text()");
    await expect(page.locator("[data-tool-output]")).toHaveValue("A");
    await page.locator("[data-tool-xpath]").fill("string(//media:thumbnail/@url)");
    await expect(page.locator("[data-tool-output]")).toHaveValue("x.jpg");
});

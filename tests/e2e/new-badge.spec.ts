import { expect, test } from "@playwright/test";
import { catalog } from "@handyweb/tools/catalog";
import { NEW_TOOL } from "../../apps/web/src/i18n/tools";

// The newest tool shows a "New" badge in the tool list, in the sidebar, and
// on its own page. No other tool shows it.

const newTool = catalog.find((tool) => tool.id === NEW_TOOL);

test("the newest tool has the badge in the tool list", async ({ page }) => {
    expect(newTool).toBeDefined();
    await page.goto("/en/tools/");
    // A tool with `alsoIn` is listed in more than one group, so count links.
    const links = page.locator(`main a[href="/en/tools/${newTool!.slug}/"]`);
    const count = await links.count();
    expect(count).toBeGreaterThan(0);
    await expect(links.locator("[data-new-badge]")).toHaveCount(count);
    await expect(page.locator("main [data-new-badge]")).toHaveCount(count);
    await expect(page.locator("main [data-new-badge]").first()).toHaveText("New");
});

test("the newest tool has the badge on its page", async ({ page }) => {
    await page.goto(`/fa/tools/${newTool!.slug}/`);
    await expect(page.locator("main [data-new-badge]")).toHaveText("جدید");
});

test("other tools have no badge on their page", async ({ page }) => {
    const other = catalog.find((tool) => tool.id !== NEW_TOOL && tool.status === "published");
    await page.goto(`/en/tools/${other!.slug}/`);
    await expect(page.locator("main [data-new-badge]")).toHaveCount(0);
    await expect(page.locator("#tool-sidebar [data-new-badge]")).toHaveCount(1);
});

import { expect, test } from "@playwright/test";
import { catalog } from "@handyweb/tools/catalog";
import { NEW_TOOL } from "../../apps/web/src/i18n/tools";

// The newest tool shows a "New" badge in the tool list, in the sidebar, and
// on its own page. No other tool shows it.

const newTool = catalog.find((tool) => tool.id === NEW_TOOL);

test("the newest tool has the badge in the tool list", async ({ page }) => {
    expect(newTool).toBeDefined();
    await page.goto("/en/tools/");
    const badges = page.locator("main [data-new-badge]");
    await expect(badges).toHaveCount(1);
    await expect(badges).toHaveText("New");
    await expect(
        page.locator(`main a[href="/en/tools/${newTool!.slug}/"] [data-new-badge]`),
    ).toHaveCount(1);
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

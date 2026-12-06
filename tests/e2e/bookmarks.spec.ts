import { expect, test } from "@playwright/test";

// A tool page bookmarks its tool, and the home page lists the bookmarks above
// the popular tools. The list is tool ids in localStorage, nothing else.

test("a bookmarked tool shows on the home page until it is removed", async ({ page }) => {
    await page.goto("/en/");
    await expect(page.locator("[data-bookmarks]")).toBeHidden();

    await page.goto("/en/tools/base64/");
    const button = page.getByRole("button", { name: "Bookmark this tool" });
    await expect(button).toHaveAttribute("aria-pressed", "false");
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => localStorage.getItem("handyweb:bookmarks"))).toBe(
        '["base64"]',
    );

    await page.goto("/fa/tools/password-generator/");
    await page.getByRole("button", { name: "نشان کردن این ابزار" }).click();

    await page.goto("/en/");
    const section = page.locator("[data-bookmarks]");
    await expect(section).toBeVisible();
    await expect(section.getByRole("heading")).toHaveText("Bookmarked Tools");
    const links = section.getByRole("link");
    await expect(links).toHaveCount(2);
    // A popular tool reads the same in both sections.
    const popular = page.locator(
        'section[aria-labelledby="popular"] a[href="/en/tools/password-generator/"]',
    );
    await expect(links.first()).toHaveText((await popular.textContent()) ?? "");
    // The newest bookmark comes first.
    await expect(links.first()).toHaveAttribute("href", "/en/tools/password-generator/");
    await expect(links.nth(1)).toHaveAttribute("href", "/en/tools/base64/");

    await page.goto("/fa/tools/base64/");
    const fa = page.getByRole("button", { name: "نشان کردن این ابزار" });
    await expect(fa).toHaveAttribute("aria-pressed", "true");
    await fa.click();
    await page.goto("/fa/tools/password-generator/");
    await page.getByRole("button", { name: "نشان کردن این ابزار" }).click();
    expect(await page.evaluate(() => localStorage.getItem("handyweb:bookmarks"))).toBeNull();

    await page.goto("/fa/");
    await expect(page.locator("[data-bookmarks]")).toBeHidden();
});

test("unknown or broken bookmark data shows nothing", async ({ page }) => {
    await page.goto("/en/");
    await page.evaluate(() => localStorage.setItem("handyweb:bookmarks", '["no-such-tool"]'));
    await page.reload();
    await expect(page.locator("[data-bookmarks]")).toBeHidden();
    await page.evaluate(() => localStorage.setItem("handyweb:bookmarks", "{broken"));
    await page.reload();
    await expect(page.locator("[data-bookmarks]")).toBeHidden();
    await page.evaluate(() => localStorage.setItem("handyweb:bookmarks", '["base64"]'));
    await page.reload();
    await expect(page.locator("[data-bookmarks]").getByRole("link")).toHaveCount(1);
});

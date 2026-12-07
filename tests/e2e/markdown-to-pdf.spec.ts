import { expect, test, type Page } from "@playwright/test";

// The Markdown to PDF tool prints a copy of the page. These tests check what
// a unit test cannot: the fonts load from this site and only when chosen, the
// strict policy of the page does not block the tool, and the printed copy has
// the page size, the page break, and the font that the user chose.

const SOURCE =
    "# سلام دنیا\n\nمتن **فارسی** و English text.\n\n```\ncode()\n```\n\n<!-- pagebreak -->\n\n## Page two\n\n![logo](https://example.com/a.png)\n";

async function open(page: Page, path: string) {
    const problems: string[] = [];
    const external: string[] = [];
    page.on("pageerror", (error) => problems.push(error.message));
    page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
    });
    page.on("request", (request) => {
        if (!request.url().startsWith("http://localhost")) external.push(request.url());
    });
    await page.goto(path);
    await page.locator("[data-tool-ready]").waitFor();
    return { problems, external };
}

test("markdown-to-pdf shows the preview with self-hosted fonts and no policy error", async ({
    page,
}) => {
    const { problems, external } = await open(page, "/en/tools/markdown-to-pdf/");
    await page.locator("[data-tool-input]").fill(SOURCE);
    const preview = page.locator("[data-tool-preview]");
    await expect(preview.locator("h1")).toHaveText("سلام دنیا");
    await expect(preview).toContainText("[logo]");
    await expect(preview.locator("img")).toHaveCount(0);
    await expect
        .poll(() =>
            page.evaluate(() => document.fonts.check('400 1em "Vazirmatn Variable"', "سلام")),
        )
        .toBe(true);
    expect(await preview.evaluate((node) => getComputedStyle(node).fontFamily)).toContain(
        "Vazirmatn Variable",
    );
    expect(problems).toEqual([]);
    expect(external).toEqual([]);
});

test("markdown-to-pdf loads a font only when the user chooses it", async ({ page }) => {
    const fontFiles: string[] = [];
    page.on("request", (request) => {
        if (/\.woff2?$/.test(request.url())) fontFiles.push(request.url());
    });
    await open(page, "/en/tools/markdown-to-pdf/");
    await page.locator("[data-tool-input]").fill("Hello world");
    await page.waitForLoadState("networkidle");
    expect(fontFiles.filter((url) => /merriweather/.test(url))).toEqual([]);
    await page.getByLabel("Body font").selectOption("merriweather");
    await expect
        .poll(() =>
            page.evaluate(() => document.fonts.check('400 1em "Merriweather Variable"', "Hello")),
        )
        .toBe(true);
    expect(fontFiles.some((url) => /merriweather/.test(url))).toBe(true);
});

test("markdown-to-pdf prints the page with the chosen size, break, and font", async ({
    page,
    browserName,
}) => {
    test.skip(browserName !== "chromium", "Only Chromium can make a PDF from the page.");
    const { problems } = await open(page, "/en/tools/markdown-to-pdf/");
    await page.evaluate(() => {
        const scope = window as unknown as { __printed: string[] };
        scope.__printed = [];
        window.print = () => {
            scope.__printed.push(document.title);
        };
    });
    await page.locator("[data-tool-input]").fill(SOURCE);
    await page.getByLabel("Heading font").selectOption("lalezar");
    await page.getByText("Letter", { exact: true }).click();
    await page.locator("[data-tool-run]").click();
    await expect(page.locator(".hw-md-print-root")).toBeAttached();
    expect(
        await page.evaluate(() => (window as never as { __printed: string[] }).__printed),
    ).toEqual(["سلام دنیا"]);
    await page.emulateMedia({ media: "print" });
    await expect(page.locator(".hw-md-print-root")).toBeVisible();
    await expect(page.locator("main")).toBeHidden();
    // The page has no margin, so the browser has no room for its title and address.
    await expect(page.locator(".hw-md-gap")).toHaveCount(2);
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
    // Letter is 612 by 792 points, and the page break makes two pages.
    expect(pdf).toContain("/MediaBox [0 0 612 792]");
    expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(2);
    expect(pdf).toMatch(/\/FontName \/[A-Z]{6}\+Vazirmatn/);
    expect(pdf).toMatch(/\/FontName \/[A-Z]{6}\+Lalezar/);
    expect(pdf).toMatch(/\/FontName \/[A-Z]{6}\+JetBrainsMono/);
    await page.emulateMedia({ media: "screen" });
    await page.evaluate(() => window.dispatchEvent(new Event("afterprint")));
    await expect(page.locator(".hw-md-print-root")).toHaveCount(0);
    expect(problems).toEqual([]);
});

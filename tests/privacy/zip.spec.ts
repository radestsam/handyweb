import { makeZip } from "@handyweb/core/files";
import { expect, expectCleanStorage, expectNoLeak, test } from "../support/privacy";

// The ZIP tool takes files, so the text suite (tools.spec.ts) does not run it.
// These tests open and make a ZIP on the page, and check that nothing left the
// browser and nothing was stored.

const secret = "secret-tax-return";

for (const locale of ["fa", "en"] as const) {
    test(`zip-tool (${locale}) opens a ZIP locally and stores nothing`, async ({
        page,
        requests,
        baseURL,
    }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.goto(`/${locale}/tools/zip-tool/`);
        await page.locator("[data-tool-ready]").waitFor();
        const zip = makeZip([
            { name: `${secret}.txt`, data: new TextEncoder().encode("income: 1") },
            { name: "folder/b.txt", data: new TextEncoder().encode("b") },
        ]);
        await page.locator('input[type="file"]').setInputFiles({
            name: `${secret}.zip`,
            mimeType: "application/zip",
            buffer: Buffer.from(zip),
        });
        await expect(page.locator("[data-tool-output]")).toHaveValue("2");
        const download = page.waitForEvent("download");
        await page.getByRole("button", { name: new RegExp(`${secret}\\.txt`) }).click();
        expect((await download).suggestedFilename()).toBe(`${secret}.txt`);
        await page.waitForLoadState("networkidle");
        expectNoLeak(requests, new URL(baseURL as string).origin, [secret, "income"]);
        await expectCleanStorage(page, [secret]);
        expect(errors).toEqual([]);
    });
}

test("zip-tool makes a ZIP locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/zip-tool/?preset=create");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles([
        {
            name: `${secret}.txt`,
            mimeType: "text/plain",
            buffer: Buffer.from("income: 1 ".repeat(100)),
        },
        { name: "b.txt", mimeType: "text/plain", buffer: Buffer.from("b") },
    ]);
    const download = page.waitForEvent("download");
    await page.locator("[data-tool-run]").click();
    expect((await download).suggestedFilename()).toBe("archive.zip");
    await expect(page.locator("[data-tool-output]")).not.toHaveValue("");
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, [secret, "income"]);
    await expectCleanStorage(page, [secret]);
});

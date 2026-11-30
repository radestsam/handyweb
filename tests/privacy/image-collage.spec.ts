import { makePng } from "../support/png";
import { expect, expectCleanStorage, expectNoLeak, test } from "../support/privacy";

// The collage tool takes files, so the text suite does not run it.
test("image-collage makes a collage locally and stores nothing", async ({
    page,
    requests,
    baseURL,
}) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.goto("/en/tools/image-collage/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles([
        { name: "secret-holiday-1.png", mimeType: "image/png", buffer: makePng(40, 20) },
        { name: "secret-holiday-2.png", mimeType: "image/png", buffer: makePng(20, 40) },
        { name: "secret-holiday-3.png", mimeType: "image/png", buffer: makePng(30, 30) },
    ]);
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+x\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-holiday"]);
    await expectCleanStorage(page, ["secret-holiday"]);
    expect(errors).toEqual([]);
});

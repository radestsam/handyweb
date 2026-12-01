import { makeFormPdf, makePdf } from "../support/pdf";
import { expect, expectCleanStorage, expectNoLeak, test } from "../support/privacy";

/*
 * PDF tools take files, not text, so the text suite (tools.spec.ts) does not
 * run them. This test uploads files made here, runs the tool, and checks that
 * nothing left the browser and nothing was stored.
 */
for (const locale of ["fa", "en"] as const) {
    test(`pdf-merge (${locale}) runs locally and stores nothing`, async ({
        page,
        requests,
        baseURL,
    }) => {
        const errors: string[] = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.goto(`/${locale}/tools/pdf-merge/`);
        await page.locator("[data-tool-ready]").waitFor();
        await page.locator('input[type="file"]').setInputFiles([
            { name: "secret-contract.pdf", mimeType: "application/pdf", buffer: await makePdf(2) },
            { name: "secret-invoice.pdf", mimeType: "application/pdf", buffer: await makePdf(1) },
        ]);
        await page.locator("[data-tool-run]").click();
        await expect(page.locator("[data-tool-output]")).toHaveValue("3");
        const download = page.waitForEvent("download");
        await page.getByRole("button", { name: locale === "fa" ? "دانلود" : "Download" }).click();
        expect((await download).suggestedFilename()).toBe("secret-contract-merged.pdf");
        await page.waitForLoadState("networkidle");
        expectNoLeak(requests, new URL(baseURL as string).origin, [
            "secret-contract",
            "secret-invoice",
        ]);
        await expectCleanStorage(page, ["secret-contract", "secret-invoice"]);
        expect(errors).toEqual([]);
    });
}

test("images-to-pdf runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makePng } = await import("../support/png");
    await page.goto("/en/tools/images-to-pdf/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles([
        { name: "secret-passport.png", mimeType: "image/png", buffer: makePng(40, 20) },
        { name: "secret-id-card.png", mimeType: "image/png", buffer: makePng(20, 40) },
    ]);
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue("2");
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download" }).click();
    expect((await download).suggestedFilename()).toBe("secret-passport.pdf");
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, [
        "secret-passport",
        "secret-id-card",
    ]);
    await expectCleanStorage(page, ["secret-passport", "secret-id-card"]);
});

test("pdf-to-images runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/pdf-to-images/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-bank-statement.pdf",
        mimeType: "application/pdf",
        buffer: await makePdf(2),
    });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue("2");
    const download = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download all (ZIP)" }).click();
    expect((await download).suggestedFilename()).toBe("secret-bank-statement-pages.zip");
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-bank-statement"]);
    await expectCleanStorage(page, ["secret-bank-statement"]);
});

test("pdf-metadata runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makePdfWithMetadata } = await import("../support/pdf");
    await page.goto("/en/tools/pdf-metadata/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-merger-plan.pdf",
        mimeType: "application/pdf",
        buffer: await makePdfWithMetadata("Secret merger plan", "Jane Roe"),
    });
    await page.locator("[data-tool-clean]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue("cleaned");
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, [
        "secret-merger-plan",
        "Secret merger plan",
        "Jane Roe",
    ]);
    await expectCleanStorage(page, ["secret-merger-plan", "Jane Roe"]);
});

test("pdf-text runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makeTextPdf } = await import("../support/pdf");
    await page.goto("/en/tools/pdf-text/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-diagnosis.pdf",
        mimeType: "application/pdf",
        buffer: await makeTextPdf(["Patient record 4471"]),
    });
    await expect(page.locator("[data-tool-output]")).toHaveValue(/Patient record 4471/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, [
        "secret-diagnosis",
        "Patient record",
    ]);
    await expectCleanStorage(page, ["secret-diagnosis", "Patient record"]);
});

test("pdf-watermark runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/pdf-watermark/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-contract.pdf",
        mimeType: "application/pdf",
        buffer: await makePdf(2),
    });
    await page.locator("[data-tool-text]").fill("Draft for Jane Roe");
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-contract", "Jane Roe"]);
    await expectCleanStorage(page, ["secret-contract", "Jane Roe"]);
});

test("pdf-pages runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/pdf-pages/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-tax-return.pdf",
        mimeType: "application/pdf",
        buffer: await makePdf(3),
    });
    await expect(page.locator("[data-tool-pages] img")).toHaveCount(3);
    await page.locator("[data-tool-split]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue("zip:3");
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-tax-return"]);
    await expectCleanStorage(page, ["secret-tax-return"]);
});

test("pdf-compress runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makePhotoPdf } = await import("../support/pdf");
    await page.goto("/en/tools/pdf-compress/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-medical-scan.pdf",
        mimeType: "application/pdf",
        buffer: await makePhotoPdf(page),
    });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+:1$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-medical-scan"]);
    await expectCleanStorage(page, ["secret-medical-scan"]);
});

test("pdf-page-numbers runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/fa/tools/pdf-page-numbers/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-contract.pdf",
        mimeType: "application/pdf",
        buffer: await makePdf(2),
    });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-contract"]);
    await expectCleanStorage(page, ["secret-contract"]);
});

test("pdf-form-filler runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/pdf-form-filler/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-application.pdf",
        mimeType: "application/pdf",
        buffer: await makeFormPdf(),
    });
    await page.getByLabel("fullName").fill("Jane Roe 4471");
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-application", "Jane Roe"]);
    await expectCleanStorage(page, ["secret-application", "Jane Roe"]);
});

test("pdf-annotate runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/pdf-annotate/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-notes.pdf",
        mimeType: "application/pdf",
        buffer: await makePdf(1),
    });
    const surface = page.locator("[data-tool-surface]");
    await surface.waitFor();
    await page.getByText("Note", { exact: true }).click();
    await page.locator("[data-tool-text]").fill("Call Jane Roe 4471");
    await surface.click({ position: { x: 60, y: 60 } });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-notes", "Jane Roe"]);
    await expectCleanStorage(page, ["secret-notes", "Jane Roe"]);
});

test("pdf-redact runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makeTextPdf } = await import("../support/pdf");
    await page.goto("/en/tools/pdf-redact/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-diagnosis.pdf",
        mimeType: "application/pdf",
        buffer: await makeTextPdf(["Patient record 4471"]),
    });
    const surface = page.locator("[data-tool-surface]");
    await surface.waitFor();
    await surface.evaluate((element) => element.scrollIntoView({ block: "start" }));
    const box = (await surface.boundingBox()) as { x: number; y: number; width: number };
    await page.mouse.move(box.x + 20, box.y + 150);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width - 20, box.y + 260, { steps: 4 });
    await page.mouse.up();
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, [
        "secret-diagnosis",
        "Patient record",
    ]);
    await expectCleanStorage(page, ["secret-diagnosis", "Patient record"]);
});

test("pdf-compare runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makeTextPdf } = await import("../support/pdf");
    await page.goto("/en/tools/pdf-compare/");
    await page.locator("[data-tool-ready]").waitFor();
    for (const [name, text] of [
        ["secret-old.pdf", "Patient record 4471"],
        ["secret-new.pdf", "Patient record 9902"],
    ] as const)
        await page
            .locator('input[type="file"]')
            .first()
            .setInputFiles({
                name,
                mimeType: "application/pdf",
                buffer: await makeTextPdf([text]),
            });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-result]")).toContainText("9902");
    await page.locator("[data-tool-picture]").click();
    await expect(page.locator("[data-tool-percent]")).toBeVisible();
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, [
        "secret-old",
        "secret-new",
        "Patient record",
    ]);
    await expectCleanStorage(page, ["secret-old", "secret-new", "Patient record"]);
});

test("pdf-signature runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/pdf-signature/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-contract.pdf",
        mimeType: "application/pdf",
        buffer: await makePdf(1),
    });
    const pad = page.locator("[data-tool-pad]");
    await pad.scrollIntoViewIfNeeded();
    const padBox = (await pad.boundingBox()) as { x: number; y: number; height: number };
    await page.mouse.move(padBox.x + 40, padBox.y + padBox.height * 0.6);
    await page.mouse.down();
    await page.mouse.move(padBox.x + 160, padBox.y + padBox.height * 0.3, { steps: 6 });
    await page.mouse.up();
    await page.locator("[data-tool-use]").click();
    const surface = page.locator("[data-tool-surface]");
    await surface.scrollIntoViewIfNeeded();
    await surface.click({ position: { x: 100, y: 300 } });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-contract"]);
    await expectCleanStorage(page, ["secret-contract"]);
});

test("pdf-crop runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/pdf-crop/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-scan.pdf",
        mimeType: "application/pdf",
        buffer: await makePdf(1),
    });
    await page.locator('[data-tool-margin="left"]').fill("10");
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-scan"]);
    await expectCleanStorage(page, ["secret-scan"]);
});

test("pdf-flatten runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makeFlattenPdf } = await import("../support/pdf");
    await page.goto("/en/tools/pdf-flatten/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-form.pdf",
        mimeType: "application/pdf",
        buffer: await makeFlattenPdf(),
    });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-form"]);
    await expectCleanStorage(page, ["secret-form"]);
});

test("pdf-images runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makeImagePdf } = await import("../support/pdf");
    await page.goto("/en/tools/pdf-images/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-album.pdf",
        mimeType: "application/pdf",
        buffer: await makeImagePdf(),
    });
    await page.getByLabel("Skip small images (under 32 pixels)").uncheck();
    await page.locator("[data-tool-run]").click();
    await expect(page.getByRole("status")).toContainText("1 images found");
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-album"]);
    await expectCleanStorage(page, ["secret-album"]);
});

test("text-to-pdf runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/text-to-pdf/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator("[data-tool-text]").fill("Patient record 4471, Jane Roe");
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["Patient record", "Jane Roe"]);
    await expectCleanStorage(page, ["Patient record", "Jane Roe"]);
});

test("cbz-to-pdf runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makeCbz } = await import("../support/pdf");
    await page.goto("/en/tools/cbz-to-pdf/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-comic.cbz",
        mimeType: "application/vnd.comicbook+zip",
        buffer: await makeCbz(["secret-page-1.png", "secret-page-2.png"]),
    });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-comic", "secret-page"]);
    await expectCleanStorage(page, ["secret-comic", "secret-page"]);
});

test("cbz-to-pdf reads a CBR locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makeCbr } = await import("../support/pdf");
    await page.goto("/en/tools/cbz-to-pdf/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-comic.cbr",
        mimeType: "application/vnd.comicbook-rar",
        buffer: await makeCbr(["secret-page-1.png", "secret-page-2.png"]),
    });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-comic", "secret-page"]);
    await expectCleanStorage(page, ["secret-comic", "secret-page"]);
});

test("pdf-watermark overlay runs locally and stores nothing", async ({
    page,
    requests,
    baseURL,
}) => {
    const { makePng } = await import("../support/png");
    await page.goto("/en/tools/pdf-watermark/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-contract.pdf",
        mimeType: "application/pdf",
        buffer: await makePdf(2),
    });
    await page.getByText("Picture", { exact: true }).click();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-logo.png",
        mimeType: "image/png",
        buffer: makePng(40, 20),
    });
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["secret-contract", "secret-logo"]);
    await expectCleanStorage(page, ["secret-contract", "secret-logo"]);
});

test("docx-to-markdown runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    const { makeDocx } = await import("../../packages/tools/src/text/docx-to-markdown/test-docx");
    await page.goto("/en/tools/docx-to-markdown/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "secret-salary-review.docx",
        mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        buffer: Buffer.from(makeDocx()),
    });
    await expect(page.locator("[data-tool-output]")).toHaveValue(/Quarterly Report/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, [
        "secret-salary-review",
        "Quarterly Report",
    ]);
    await expectCleanStorage(page, ["secret-salary-review", "Quarterly Report"]);
});

test("markdown-to-docx runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/markdown-to-docx/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator("[data-tool-input]").fill("# Secret merger plan\n\nCode name Falcon.");
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue(/^\d+$/);
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, ["Secret merger plan", "Falcon"]);
    await expectCleanStorage(page, ["Secret merger plan", "Falcon"]);
});

test("invoice-generator runs locally and stores nothing", async ({ page, requests, baseURL }) => {
    await page.goto("/en/tools/invoice-generator/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('[data-tool-field="seller-name"]').fill("Secret Customer Co");
    await page.locator('[data-tool-field="item-0-description"]').fill("Confidential audit");
    await page.locator('[data-tool-field="item-0-price"]').fill("9999");
    await page.locator("[data-tool-run]").click();
    await expect(page.locator("[data-tool-output]")).toHaveValue("1");
    await page.waitForLoadState("networkidle");
    expectNoLeak(requests, new URL(baseURL as string).origin, [
        "Secret Customer",
        "Confidential audit",
    ]);
    await expectCleanStorage(page, ["Secret Customer", "Confidential audit", "9999"]);
});

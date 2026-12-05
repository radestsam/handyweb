import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

// The tool makes an XLSX file in a worker-ready code path and reads it back.
// This test converts CSV to XLSX, downloads the file, loads the same file in
// the other direction, and checks the CSV text, including Persian text and a
// leading zero.
test("csv-xlsx converts CSV to XLSX and back", async ({ page }) => {
    await page.goto("/en/tools/csv-xlsx/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator("[data-tool-input]").fill("name,age\nسارا,30\nAli,007");
    await expect(page.locator("[data-tool-output]")).toHaveValue(/3 rows × 2 columns/);

    const [download] = await Promise.all([
        page.waitForEvent("download"),
        page.getByRole("button", { name: "Download XLSX" }).click(),
    ]);
    expect(download.suggestedFilename()).toBe("data.xlsx");
    const path = await download.path();
    const bytes = await readFile(path);
    expect(bytes.subarray(0, 2).toString("latin1")).toBe("PK");

    await page.getByRole("radio", { name: "Excel to CSV" }).check({ force: true });
    await page.locator('input[type="file"]').setInputFiles(path);
    const output = page.locator("textarea").last();
    await expect(output).toHaveValue("﻿name,age\nسارا,30\nAli,007");

    await page.getByLabel("Add a BOM").uncheck();
    await expect(output).toHaveValue("name,age\nسارا,30\nAli,007");
});

test("csv-xlsx shows an error for a file that is not a workbook", async ({ page }) => {
    await page.goto("/en/tools/csv-xlsx/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.getByRole("radio", { name: "Excel to CSV" }).check({ force: true });
    await page.locator('input[type="file"]').setInputFiles({
        name: "bad.xlsx",
        mimeType: "application/octet-stream",
        buffer: Buffer.from("this is not a zip file"),
    });
    await expect(page.getByRole("alert")).toContainText("not a ZIP file");
});

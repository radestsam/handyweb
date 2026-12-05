import { expect, test } from "@playwright/test";
import initSqlJs from "sql.js";

// The SQLite engine is WebAssembly in a worker. This test opens a real
// database file, browses it, runs a query, checks that a write is refused,
// and stops a query that never ends. It also checks that the CSP blocks
// nothing, because WebAssembly needs 'wasm-unsafe-eval'.
async function database(): Promise<Buffer> {
    const SQL = await initSqlJs();
    const db = new SQL.Database();
    db.exec(`
        CREATE TABLE people (id INTEGER PRIMARY KEY, name TEXT NOT NULL, photo BLOB);
        INSERT INTO people VALUES (1, 'سارا', x'0102'), (2, 'Ali', NULL), (3, 'Bob', NULL);
        CREATE VIEW names AS SELECT name FROM people;
    `);
    const bytes = db.export();
    db.close();
    return Buffer.from(bytes);
}

test("sqlite-viewer opens a file, runs a query, refuses a write, and stops a loop", async ({
    page,
}) => {
    const problems: string[] = [];
    page.on("console", (message) => {
        if (message.type() === "error") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(error.message));

    await page.goto("/en/tools/sqlite-viewer/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "people.sqlite",
        mimeType: "application/octet-stream",
        buffer: await database(),
    });

    await expect(page.getByLabel("Table or view")).toHaveValue("people");
    await expect(page.getByText("3 rows", { exact: false }).first()).toBeVisible();
    await expect(page.getByRole("cell", { name: "سارا" })).toBeVisible();
    await expect(page.getByText("BLOB · 2 bytes")).toBeVisible();
    await expect(page.getByText("NULL").first()).toBeVisible();

    const sql = page.getByLabel("SQL query (read only)");
    await sql.fill("SELECT name FROM people WHERE id = 2");
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await expect(page.getByText("1 rows")).toBeVisible();
    await expect(
        page.getByRole("table", { name: "Result" }).getByRole("cell", { name: "Ali" }),
    ).toBeVisible();

    await sql.fill("DELETE FROM people");
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await expect(page.getByRole("alert")).toContainText(/readonly/i);

    await sql.fill(
        "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c) SELECT count(*) FROM c",
    );
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await page.getByRole("button", { name: "Stop" }).click();
    await expect(page.getByRole("alert")).toContainText("canceled");

    // The page is alive, and the next query opens the file again.
    await sql.fill("SELECT count(*) AS n FROM people");
    await page.getByRole("button", { name: "Run", exact: true }).click();
    await expect(
        page.getByRole("table", { name: "Result" }).getByRole("cell", { name: "3" }),
    ).toBeVisible();

    expect(problems).toEqual([]);
});

test("sqlite-viewer shows an error for a file that is not a database", async ({ page }) => {
    await page.goto("/en/tools/sqlite-viewer/");
    await page.locator("[data-tool-ready]").waitFor();
    await page.locator('input[type="file"]').setInputFiles({
        name: "bad.db",
        mimeType: "application/octet-stream",
        buffer: Buffer.from("this is not an sqlite database file at all"),
    });
    await expect(page.getByRole("alert")).toContainText("not an SQLite database");
});

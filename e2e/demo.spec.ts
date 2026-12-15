import { expect, test } from "@playwright/test";

test.describe("demo dashboard", () => {
  test("shows DORA metrics, charts and PR table", async ({ page }) => {
    await page.goto("/demo");
    await expect(page.getByRole("heading", { name: "acme/web-app" })).toBeVisible();
    for (const label of [
      "Deploy frequency",
      "Lead time",
      "Change failure rate",
      "Time to restore",
    ]) {
      await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
    }
    await expect(page.getByText("Deploys per week")).toBeVisible();
    await expect(page.locator(".recharts-bar-rectangle").first()).toBeVisible();
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByRole("table").getByRole("row")).toHaveCount(11); // header + 10
  });

  test("range and environment filters update the URL and data", async ({ page }) => {
    await page.goto("/demo");
    const summary = page.getByText(/\d+ deploys · DORA level/);
    const before = await summary.textContent();

    await page
      .getByRole("group", { name: "Date range" })
      .getByRole("link", { name: "90d" })
      .click();
    await expect(page).toHaveURL(/days=90/);
    await expect(summary).not.toHaveText(before!);

    await page
      .getByRole("group", { name: "Environment" })
      .getByRole("link", { name: "staging" })
      .click();
    await expect(page).toHaveURL(/days=90/);
    await expect(page).toHaveURL(/env=staging/);
    await expect(page.getByRole("link", { name: "staging" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  test("filters survive a reload (shareable URL)", async ({ page }) => {
    await page.goto("/demo?days=7&env=staging");
    await expect(page.getByRole("link", { name: "7d" })).toHaveAttribute("aria-current", "true");
    await expect(page.getByRole("link", { name: "staging" })).toHaveAttribute(
      "aria-current",
      "true",
    );
  });

  test("sorts PR table by lead time", async ({ page }) => {
    await page.goto("/demo?days=90");
    await page.getByRole("link", { name: /Lead time/ }).click();
    await expect(page).toHaveURL(/sort=lead/);
    const header = page.getByRole("columnheader", { name: /Lead time/ });
    await expect(header).toHaveAttribute("aria-sort", "descending");
    // slowest PRs are flagged and come first
    await expect(page.getByRole("table").getByRole("row").nth(1)).toContainText("slow");
  });

  test("searches PRs and shows empty result", async ({ page }) => {
    await page.goto("/demo?days=90");
    const search = page
      .getByRole("searchbox", { name: "Search pull requests" })
      .or(page.getByLabel("Search pull requests"));
    await search.fill("checkout");
    await search.press("Enter");
    await expect(page).toHaveURL(/q=checkout/);
    const rows = page.getByRole("table").getByRole("row");
    await expect(rows.nth(1)).toContainText(/checkout/i);

    await search.fill("zzz-no-match");
    await search.press("Enter");
    await expect(page.getByText("No pull requests match.")).toBeVisible();
  });

  test("paginates PR table", async ({ page }) => {
    await page.goto("/demo?days=90");
    await expect(page.getByText(/Page 1 of \d+/)).toBeVisible();
    await page.getByRole("link", { name: "Next" }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByText(/Page 2 of \d+/)).toBeVisible();
    await expect(page.getByRole("link", { name: "Previous" })).toBeVisible();
  });

  test("shows empty state for unknown environment", async ({ page }) => {
    await page.goto("/demo?env=qa");
    await expect(page.getByRole("status")).toContainText("No qa deploys");
    await expect(page.getByRole("table")).toHaveCount(0);
  });
});

test.describe("theme", () => {
  test("toggles dark mode and remembers it", async ({ page }) => {
    await page.goto("/demo");
    await page.getByRole("button", { name: "Switch to dark mode" }).click();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await page.reload();
    await expect(page.locator("html")).toHaveClass(/dark/);
    await expect(page.getByRole("button", { name: "Switch to light mode" })).toBeVisible();
  });

  test("follows system dark preference on first visit", async ({ browser }) => {
    const ctx = await browser.newContext({ colorScheme: "dark" });
    const page = await ctx.newPage();
    await page.goto("/demo");
    await expect(page.locator("html")).toHaveClass(/dark/);
    await ctx.close();
  });
});

test.describe("other pages", () => {
  test("home links to demo", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "View live demo" }).click();
    await expect(page).toHaveURL(/\/demo$/);
  });

  test("repos page asks anonymous users to sign in", async ({ page }) => {
    await page.goto("/repos");
    await expect(page.getByText("Sign in to see your repos")).toBeVisible();
  });

  test("unknown page shows not found", async ({ page }) => {
    await page.goto("/does-not-exist");
    await expect(page.getByText("Page not found")).toBeVisible();
  });
});

test("mobile layout fits the screen @mobile", async ({ page }) => {
  await page.goto("/demo?days=90");
  await expect(page.getByRole("table")).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  // author column collapses under the title on small screens
  await expect(page.getByRole("columnheader", { name: "Author" })).toBeHidden();
});

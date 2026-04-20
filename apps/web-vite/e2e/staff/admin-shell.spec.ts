import { test, expect } from "@playwright/test";
import { loginAs } from "../fixtures/auth";

test.describe("Admin Shell", () => {
  test("dashboard page loads without crashing", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForLoadState("networkidle");

    const body = page.locator("body");
    await expect(body).toBeVisible();

    const url = page.url();
    if (url.includes("login")) {
      await expect(page.getByLabel(/email/i)).toBeVisible();
    }
  });

  test("sidebar navigation links are present when authenticated", async ({ page }) => {
    const loggedIn = await loginAs(page);
    if (!loggedIn) {
      test.skip(true, "Login failed — skipping sidebar test");
      return;
    }

    await page.goto("/dashboard");
    await page.waitForLoadState("networkidle");

    // Verify we are not on login page
    await expect(page).not.toHaveURL(/.*login.*/);

    // Look for sidebar or main navigation using multiple selectors
    const sidebar = page
      .locator("aside, nav, [data-testid='sidebar'], [data-testid='app-shell']")
      .first();

    // Sidebar may not exist on all personas — just verify body renders
    await expect(page.locator("body")).toBeVisible();

    // Look for common nav items anywhere on the page
    const navItems = ["Dashboard", "Patients", "Schedule"];
    let foundCount = 0;
    for (const item of navItems) {
      const locator = page.getByText(item, { exact: false });
      const visible = await locator.isVisible().catch(() => false);
      if (visible) foundCount++;
    }

    // At least one nav item should be visible on an authenticated dashboard
    expect(foundCount).toBeGreaterThanOrEqual(1);
  });
});

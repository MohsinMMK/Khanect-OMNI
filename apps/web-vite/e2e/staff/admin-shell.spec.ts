import { test, expect } from "@playwright/test";

test.describe("Admin Shell", () => {
  test("dashboard page loads without crashing", async ({ page }) => {
    await page.goto("/dashboard");
    await page.waitForLoadState("networkidle");

    // Body should render regardless of auth state
    const body = page.locator("body");
    await expect(body).toBeVisible();

    // If unauthenticated, we expect to land on login
    const url = page.url();
    if (url.includes("login")) {
      await expect(page.getByLabel(/email/i)).toBeVisible();
    }
  });

  test("sidebar navigation links are present when authenticated", async ({ page }) => {
    // Placeholder: when auth fixture is wired to a real test user,
    // this test should verify sidebar items like Dashboard, Patients, Schedule, etc.
    test.skip("Requires authenticated E2E user — implement after test user seeding");
  });
});

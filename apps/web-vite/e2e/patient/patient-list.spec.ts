import { test, expect } from "../fixtures/auth";

test.describe("Patient List", () => {
  test("unauthenticated user is redirected to login", async ({ page }) => {
    await page.goto("/patients");
    await page.waitForLoadState("networkidle");
    await expect(page).toHaveURL(/.*login.*/, { timeout: 15000 });
  });

  test("authenticated admin can view patient list page structure", async ({
    authenticatedPage,
  }) => {
    await authenticatedPage.goto("/patients");
    await authenticatedPage.waitForLoadState("networkidle");

    // Should not redirect to login
    await expect(authenticatedPage).not.toHaveURL(/.*login.*/);

    // Page body should be visible
    await expect(authenticatedPage.locator("body")).toBeVisible();

    // Patient list typically has a heading or table
    const heading = authenticatedPage.locator("h1, h2").first();
    await expect(heading).toBeVisible();
  });
});

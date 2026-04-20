import { test, expect } from "@playwright/test";

test.describe("Patient List", () => {
  test("unauthenticated user is redirected to login", async ({ page }) => {
    await page.goto("/patients");
    await page.waitForLoadState("networkidle");

    // The _authenticated layout should redirect to login after auth check
    await expect(page).toHaveURL(/.*login.*/, { timeout: 15000 });
  });

  test("authenticated admin can view patient list page structure", async ({ page }) => {
    // This test requires a valid test user.
    // For now, verify the page loads without auth redirect (placeholder).
    await page.goto("/patients");

    // If we have no valid session, we expect redirect
    const url = page.url();
    if (url.includes("login")) {
      test.skip("No authenticated session available — skipping patient list UI verification");
    }

    await expect(page.locator("body")).toBeVisible();
  });
});

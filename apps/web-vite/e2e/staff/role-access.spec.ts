import { test, expect } from "../fixtures/auth";

test.describe("Staff / Role-Based Access Control", () => {
  test("admin can access admin-only routes", async ({ authenticatedPage }) => {
    const adminRoutes = ["/dashboard", "/staff", "/billing", "/schedule", "/patients"];

    for (const route of adminRoutes) {
      await authenticatedPage.goto(route);
      await authenticatedPage.waitForLoadState("networkidle");

      const url = authenticatedPage.url();
      const onLogin = url.includes("/login");
      const onUnauthorized = url.includes("/unauthorized");

      expect(onLogin || onUnauthorized).toBe(false);
      await expect(authenticatedPage.locator("body")).toBeVisible();
    }
  });

  test("provider can access provider routes", async ({ providerPage }) => {
    const providerRoutes = ["/provider", "/provider/schedule", "/provider/patients"];

    for (const route of providerRoutes) {
      await providerPage.goto(route);
      await providerPage.waitForLoadState("networkidle");

      const url = providerPage.url();
      const onLogin = url.includes("/login");
      const onUnauthorized = url.includes("/unauthorized");

      expect(onLogin || onUnauthorized).toBe(false);
      await expect(providerPage.locator("body")).toBeVisible();
    }
  });

  test("staff can access facilities routes", async ({ staffPage }) => {
    const staffRoutes = ["/facilities", "/facilities/beds", "/facilities/schedule"];

    for (const route of staffRoutes) {
      await staffPage.goto(route);
      await staffPage.waitForLoadState("networkidle");

      const url = staffPage.url();
      const onLogin = url.includes("/login");
      const onUnauthorized = url.includes("/unauthorized");

      expect(onLogin || onUnauthorized).toBe(false);
      await expect(staffPage.locator("body")).toBeVisible();
    }
  });

  test("unauthenticated user is redirected from protected routes", async ({ page }) => {
    const protectedRoutes = ["/dashboard", "/patients", "/schedule", "/billing", "/staff"];

    for (const route of protectedRoutes) {
      await page.goto(route);
      await page.waitForLoadState("networkidle");

      // Wait for auth check + potential redirect
      try {
        await page.waitForURL(
          (url) => url.pathname.includes("/login") || url.pathname.includes("/unauthorized"),
          {
            timeout: 5000,
          },
        );
      } catch {
        // If no redirect happened, check current URL
      }

      const url = page.url();
      const redirected = url.includes("/login") || url.includes("/unauthorized");
      expect(redirected).toBe(true);
    }
  });

  test("persona switcher is visible for admin", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/dashboard");
    await authenticatedPage.waitForLoadState("networkidle");

    // Look for persona selector in sidebar/header
    const personas = ["Admin", "Provider", "Facilities", "Fulfillment"];
    let foundPersona = false;

    for (const label of personas) {
      const el = authenticatedPage.getByText(label, { exact: false }).first();
      const visible = await el.isVisible().catch(() => false);
      if (visible) {
        foundPersona = true;
        break;
      }
    }

    // Also look for a select/dropdown that might contain personas
    const select = authenticatedPage.locator("select").first();
    const hasSelect = await select.isVisible().catch(() => false);

    expect(foundPersona || hasSelect).toBe(true);
  });
});

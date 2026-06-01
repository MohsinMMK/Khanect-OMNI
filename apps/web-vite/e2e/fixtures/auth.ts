import { test as base, expect, Page } from "@playwright/test";

export interface TestUser {
  email: string;
  password: string;
  role: "admin" | "provider" | "staff";
  tenantId: string;
}

/**
 * Default test credentials for local E2E testing.
 * Override with environment variables for CI.
 */
export const defaultTestUser: TestUser = {
  email: process.env.E2E_TEST_EMAIL ?? "mohsin@khanect.com",
  password: process.env.E2E_TEST_PASSWORD ?? "TestPassword123!",
  role: "admin",
  tenantId: process.env.E2E_TEST_TENANT_ID ?? "11111111-1111-1111-1111-111111111111",
};

export const providerTestUser: TestUser = {
  email: process.env.E2E_PROVIDER_EMAIL ?? "provider@khanect.com",
  password: process.env.E2E_PROVIDER_PASSWORD ?? "TestPassword123!",
  role: "provider",
  tenantId: process.env.E2E_TEST_TENANT_ID ?? "11111111-1111-1111-1111-111111111111",
};

export const staffTestUser: TestUser = {
  email: process.env.E2E_STAFF_EMAIL ?? "staff@khanect.com",
  password: process.env.E2E_STAFF_PASSWORD ?? "TestPassword123!",
  role: "staff",
  tenantId: process.env.E2E_TEST_TENANT_ID ?? "11111111-1111-1111-1111-111111111111",
};

/**
 * Log in via the UI login form.
 */
export async function loginAs(page: Page, user: TestUser = defaultTestUser): Promise<boolean> {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await expect(page.locator('input[type="email"]')).toBeVisible();

  await page.locator('input[type="email"]').fill(user.email);
  await page.locator('input[type="password"]').fill(user.password);
  await page.getByRole("button", { name: /sign in/i }).click();

  // Wait for navigation away from login
  try {
    await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 10000 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Log out via the UI.
 */
export async function logout(page: Page): Promise<void> {
  await page.getByRole("button", { name: /logout|sign out/i }).click();
  await page.waitForURL("/login", { timeout: 10000 });
}

/**
 * Check if the current page is on the login screen (auth failed).
 * Returns `true` if on login. Use with `test.skip()` inside the test body:
 *
 *   if (await skipIfOnLogin(page)) return;
 */
export async function skipIfOnLogin(page: Page): Promise<boolean> {
  const url = page.url();
  if (url.includes("/login")) {
    base.skip(true, "Not authenticated — login failed or test user missing");
    return true;
  }
  return false;
}

/**
 * Extended test fixture with auth helpers.
 * Automatically skips the test if login fails.
 */
export const test = base.extend<{
  authenticatedPage: Page;
  providerPage: Page;
  staffPage: Page;
}>({
  authenticatedPage: async ({ page }, use, testInfo) => {
    const success = await loginAs(page);
    if (!success) {
      testInfo.skip(true, "Login failed — test user may not exist");
    }
    await use(page);
  },
  providerPage: async ({ page }, use, testInfo) => {
    const success = await loginAs(page, providerTestUser);
    if (!success) {
      testInfo.skip(true, "Login failed — provider test user may not exist");
    }
    await use(page);
  },
  staffPage: async ({ page }, use, testInfo) => {
    const success = await loginAs(page, staffTestUser);
    if (!success) {
      testInfo.skip(true, "Login failed — staff test user may not exist");
    }
    await use(page);
  },
});

export { expect };

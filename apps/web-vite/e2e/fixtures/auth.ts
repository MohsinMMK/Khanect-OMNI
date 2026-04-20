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
  email: process.env.E2E_TEST_EMAIL ?? "test@khanect.com",
  password: process.env.E2E_TEST_PASSWORD ?? "TestPassword123!",
  role: "admin",
  tenantId: process.env.E2E_TEST_TENANT_ID ?? "00000000-0000-0000-0000-000000000001",
};

/**
 * Log in via the UI login form.
 */
export async function loginAs(page: Page, user: TestUser = defaultTestUser): Promise<void> {
  await page.goto("/login");
  await expect(page.locator("h1")).toContainText("Sign in");

  await page.getByLabel(/email/i).fill(user.email);
  await page.getByLabel(/password/i).fill(user.password);
  await page.getByRole("button", { name: /sign in/i }).click();

  // Wait for navigation away from login
  await page.waitForURL((url) => !url.pathname.includes("/login"), { timeout: 10000 });
}

/**
 * Log out via the UI.
 */
export async function logout(page: Page): Promise<void> {
  await page.getByRole("button", { name: /logout|sign out/i }).click();
  await page.waitForURL("/login", { timeout: 10000 });
}

/**
 * Extended test fixture with auth helpers.
 */
export const test = base.extend<{
  authenticatedPage: Page;
}>({
  authenticatedPage: async ({ page }, use) => {
    await loginAs(page);
    await use(page);
  },
});

export { expect };

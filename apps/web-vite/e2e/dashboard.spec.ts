import { test, expect } from "@playwright/test";

test("dashboard page loads", async ({ page }) => {
  const response = await page.goto("http://127.0.0.1:3000/dashboard");
  await page.waitForLoadState("networkidle");
  await page.screenshot({ path: "dashboard-test.png" });

  const bodyText = await page.locator("body").textContent();
  console.log("Page content:", bodyText?.substring(0, 500));
});

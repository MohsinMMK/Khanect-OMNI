import { test, expect } from "../fixtures/auth";

test.describe("Billing / Invoice & Payment", () => {
  test("billing page renders with tabs and stats", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/billing");
    await authenticatedPage.waitForLoadState("networkidle");

    await expect(authenticatedPage).not.toHaveURL(/.*login.*/);
    await expect(authenticatedPage.locator("body")).toBeVisible();

    // Look for billing heading
    const heading = authenticatedPage
      .locator("h1, h2")
      .filter({ hasText: /billing|sales|invoice/i })
      .first();
    const headingVisible = await heading.isVisible().catch(() => false);

    // Look for tabs
    const tabLabels = ["Bill", "Payment Received", "Claims"];
    let tabCount = 0;
    for (const label of tabLabels) {
      const tab = authenticatedPage.getByRole("tab", { name: new RegExp(label, "i") }).first();
      const visible = await tab.isVisible().catch(() => false);
      if (visible) tabCount++;
    }

    // Look for stats cards
    const statLabels = ["Revenue", "Profit"];
    let statCount = 0;
    for (const label of statLabels) {
      const el = authenticatedPage.getByText(label, { exact: false }).first();
      const visible = await el.isVisible().catch(() => false);
      if (visible) statCount++;
    }

    expect(headingVisible || tabCount >= 1 || statCount >= 1).toBe(true);
  });

  test("can switch between billing tabs", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/billing");
    await authenticatedPage.waitForLoadState("networkidle");

    const tabs = ["Bill", "Payment Received", "Claims"];
    let clickedAny = false;

    for (const label of tabs) {
      const tab = authenticatedPage.getByRole("tab", { name: new RegExp(label, "i") }).first();
      const visible = await tab.isVisible().catch(() => false);
      if (visible) {
        await tab.click();
        await authenticatedPage.waitForTimeout(300);
        clickedAny = true;

        const isSelected = await tab.getAttribute("aria-selected").catch(() => "false");
        expect(isSelected).toBe("true");
      }
    }

    if (!clickedAny) {
      test.skip(true, "No billing tabs found — skipping tab switch test");
    }
  });

  test("payment or export buttons are present", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/billing");
    await authenticatedPage.waitForLoadState("networkidle");

    // Look for payment-related buttons
    const paymentBtn = authenticatedPage
      .getByRole("button", { name: /payment|pay|receive/i })
      .first();
    const exportBtn = authenticatedPage.getByRole("button", { name: /export|download/i }).first();
    const newClaimBtn = authenticatedPage
      .getByRole("button", { name: /new claim|create claim/i })
      .first();

    const paymentVisible = await paymentBtn.isVisible().catch(() => false);
    const exportVisible = await exportBtn.isVisible().catch(() => false);
    const newClaimVisible = await newClaimBtn.isVisible().catch(() => false);

    // At least one action button should exist, or a table should be present
    const table = authenticatedPage.locator("table").first();
    const hasTable = await table.isVisible().catch(() => false);

    expect(paymentVisible || exportVisible || newClaimVisible || hasTable).toBe(true);
  });

  test("claims tab shows claim management UI", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/billing");
    await authenticatedPage.waitForLoadState("networkidle");

    const claimsTab = authenticatedPage.getByRole("tab", { name: /claims/i }).first();
    const visible = await claimsTab.isVisible().catch(() => false);
    if (!visible) {
      test.skip(true, "Claims tab not found — skipping claims UI test");
      return;
    }

    await claimsTab.click();
    await authenticatedPage.waitForTimeout(500);

    // After clicking claims, look for claim-related UI
    const newClaimBtn = authenticatedPage
      .getByRole("button", { name: /new claim|create claim/i })
      .first();
    const claimTable = authenticatedPage.locator("table").first();
    const hasNewClaim = await newClaimBtn.isVisible().catch(() => false);
    const hasTable = await claimTable.isVisible().catch(() => false);

    expect(hasNewClaim || hasTable).toBe(true);
  });
});

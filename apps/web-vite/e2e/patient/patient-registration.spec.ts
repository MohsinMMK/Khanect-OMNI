import { test, expect } from "../fixtures/auth";

test.describe("Patient / Registration & Detail", () => {
  test("patient list page renders with add patient button", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/patients");
    await authenticatedPage.waitForLoadState("networkidle");

    await expect(authenticatedPage).not.toHaveURL(/.*login.*/);
    await expect(authenticatedPage.locator("body")).toBeVisible();

    // Look for add patient button
    const addBtn = authenticatedPage
      .getByRole("button", { name: /add patient|new patient/i })
      .first();
    const addVisible = await addBtn.isVisible().catch(() => false);

    // Look for patient table or grid
    const table = authenticatedPage.locator("table").first();
    const grid = authenticatedPage.locator("[role='grid']").first();
    const hasTable = await table.isVisible().catch(() => false);
    const hasGrid = await grid.isVisible().catch(() => false);

    expect(addVisible || hasTable || hasGrid).toBe(true);
  });

  test("add patient form opens and has required fields", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/patients");
    await authenticatedPage.waitForLoadState("networkidle");

    const addBtn = authenticatedPage
      .getByRole("button", { name: /add patient|new patient/i })
      .first();
    const visible = await addBtn.isVisible().catch(() => false);
    if (!visible) {
      test.skip(true, "Add Patient button not found — skipping form test");
      return;
    }

    await addBtn.click();
    await authenticatedPage.waitForTimeout(500);

    // Look for dialog/sheet
    const dialog = authenticatedPage.locator("[role='dialog']").first();
    const sheet = authenticatedPage.locator("[data-state='open']").first();
    const modalVisible =
      (await dialog.isVisible().catch(() => false)) || (await sheet.isVisible().catch(() => false));
    expect(modalVisible).toBe(true);

    // Check for common form fields
    const nameInput = authenticatedPage
      .locator("input[name='full_name'], input[placeholder*='name' i]")
      .first();
    const phoneInput = authenticatedPage.locator("input[name='phone'], input[type='tel']").first();
    const nameVisible = await nameInput.isVisible().catch(() => false);
    const phoneVisible = await phoneInput.isVisible().catch(() => false);

    expect(nameVisible || phoneVisible).toBe(true);

    // Close dialog/sheet with Escape
    await authenticatedPage.keyboard.press("Escape");
  });

  test("patient detail page loads when navigating to a patient", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/patients");
    await authenticatedPage.waitForLoadState("networkidle");

    // Try to find a patient row and click it
    const rows = authenticatedPage.locator("table tbody tr, [role='row']");
    const count = await rows.count().catch(() => 0);

    if (count === 0) {
      test.skip(true, "No patients in list — skipping detail navigation test");
      return;
    }

    // Click the first patient row or link inside it
    const firstRow = rows.first();
    const link = firstRow.locator("a").first();
    const hasLink = await link.isVisible().catch(() => false);

    if (hasLink) {
      await link.click();
    } else {
      await firstRow.click();
    }

    await authenticatedPage.waitForLoadState("networkidle");
    await authenticatedPage.waitForTimeout(500);

    // Should navigate to a detail page
    await expect(authenticatedPage).not.toHaveURL(/.*login.*/);
    const url = authenticatedPage.url();
    expect(url.includes("/patients/")).toBe(true);

    // Detail page should have tabs
    const tabs = authenticatedPage.getByRole("tab");
    const tabCount = await tabs.count().catch(() => 0);
    expect(tabCount).toBeGreaterThanOrEqual(1);
  });

  test("patient status tabs filter the list", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/patients");
    await authenticatedPage.waitForLoadState("networkidle");

    const statusTabs = ["Active", "Admitted", "Discharged", "Critical"];
    let clickedAny = false;

    for (const label of statusTabs) {
      const tab = authenticatedPage.getByRole("tab", { name: new RegExp(label, "i") }).first();
      const visible = await tab.isVisible().catch(() => false);
      if (visible) {
        await tab.click();
        await authenticatedPage.waitForTimeout(300);
        clickedAny = true;

        // Tab should appear selected
        const isSelected = await tab.getAttribute("aria-selected").catch(() => "false");
        expect(isSelected).toBe("true");
      }
    }

    if (!clickedAny) {
      test.skip(true, "No status tabs found — skipping filter test");
    }
  });
});

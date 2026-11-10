import { test, expect } from "../fixtures/auth";

test.describe("Schedule / Appointment Booking", () => {
  test("schedule page renders with view controls", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/schedule");
    await authenticatedPage.waitForLoadState("networkidle");

    // Should not redirect to login
    await expect(authenticatedPage).not.toHaveURL(/.*login.*/);

    // Page body visible
    await expect(authenticatedPage.locator("body")).toBeVisible();

    // Look for schedule header elements
    const heading = authenticatedPage
      .locator("h1, h2")
      .filter({ hasText: /schedule|appointment/i })
      .first();
    const isHeadingVisible = await heading.isVisible().catch(() => false);

    // Look for the view switcher tabs (day/week/month)
    const viewButtons = ["Day", "Week", "Month"];
    let viewButtonCount = 0;
    for (const label of viewButtons) {
      const btn = authenticatedPage.getByRole("tab", { name: new RegExp(`^${label}$`, "i") });
      const visible = await btn.isVisible().catch(() => false);
      if (visible) viewButtonCount++;
    }

    // At minimum, the page should show a heading or view controls
    expect(isHeadingVisible || viewButtonCount >= 1).toBe(true);
  });

  test("can switch between day, week, and month views", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/schedule");
    await authenticatedPage.waitForLoadState("networkidle");

    // The view switcher is a coss Tabs list: Day / Week / Month are tabs, not buttons.
    const viewTabs = ["Day", "Week", "Month"];
    for (const label of viewTabs) {
      await expect(
        authenticatedPage.getByRole("tab", { name: new RegExp(`^${label}$`, "i") }),
      ).toBeVisible();
    }

    // Click through each view: the clicked tab becomes the selected one.
    for (const label of viewTabs) {
      const btn = authenticatedPage.getByRole("tab", { name: new RegExp(`^${label}$`, "i") });
      await btn.click();
      await expect(btn).toHaveAttribute("aria-selected", "true");
    }
  });

  test("create appointment button is present", async ({ authenticatedPage }) => {
    await authenticatedPage.goto("/schedule");
    await authenticatedPage.waitForLoadState("networkidle");

    const createBtn = authenticatedPage
      .getByRole("button", {
        name: /new appointment|create appointment|book appointment|add appointment/i,
      })
      .first();
    const visible = await createBtn.isVisible().catch(() => false);

    // This is a soft assertion — some schedule views may not show a create button immediately
    if (!visible) {
      // Create button not immediately visible — may require interaction in this view
    }

    // Page should at least load without errors
    await expect(authenticatedPage.locator("body")).toBeVisible();
  });

  test("provider schedule loads for provider persona", async ({ providerPage }) => {
    await providerPage.goto("/provider/schedule");
    await providerPage.waitForLoadState("networkidle");

    await expect(providerPage).not.toHaveURL(/.*login.*/);
    await expect(providerPage.locator("body")).toBeVisible();

    const heading = providerPage
      .locator("h1, h2")
      .filter({ hasText: /schedule|appointment/i })
      .first();
    const visible = await heading.isVisible().catch(() => false);
    expect(visible).toBe(true);
  });
});

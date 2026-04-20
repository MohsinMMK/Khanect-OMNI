import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const PAGES = [
  { path: "/login", name: "Login" },
  { path: "/", name: "Landing" },
];

test.describe("Accessibility / Critical Pages", () => {
  for (const { path, name } of PAGES) {
    test(`${name} page should have no critical or serious a11y violations`, async ({ page }) => {
      await page.goto(path);
      await page.waitForLoadState("networkidle");

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
        .analyze();

      const seriousViolations = results.violations.filter(
        (v) => v.impact === "critical" || v.impact === "serious"
      );

      expect(
        seriousViolations,
        `Found ${seriousViolations.length} critical/serious a11y violations on ${path}:\n${seriousViolations
          .map((v) => `  - ${v.help} (${v.impact}): ${v.description}`)
          .join("\n")}`
      ).toHaveLength(0);
    });
  }

  test("authenticated pages placeholder", async () => {
    // TODO: Add a11y scans for /dashboard, /patients, /schedule
    // after E2E auth fixtures are wired to a valid test user.
    test.skip(true, "Requires authenticated test user for a11y baseline");
  });
});

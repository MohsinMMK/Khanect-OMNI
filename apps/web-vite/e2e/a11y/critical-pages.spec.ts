import { test as baseTest, expect } from "@playwright/test";
import { test as authTest } from "../fixtures/auth";
import AxeBuilder from "@axe-core/playwright";

const PUBLIC_PAGES = [
  { path: "/login", name: "Login" },
  { path: "/", name: "Landing" },
];

const AUTH_PAGES = [
  { path: "/dashboard", name: "Dashboard" },
  { path: "/patients", name: "Patients" },
  { path: "/schedule", name: "Schedule" },
];

async function runA11yScan(page: any, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");

  const results = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();

  const seriousViolations = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );

  expect(
    seriousViolations,
    `Found ${seriousViolations.length} critical/serious a11y violations on ${path}:\n${seriousViolations
      .map((v) => `  - ${v.help} (${v.impact}): ${v.description}`)
      .join("\n")}`,
  ).toHaveLength(0);
}

baseTest.describe("Accessibility / Public Pages", () => {
  for (const { path, name } of PUBLIC_PAGES) {
    baseTest(
      `${name} page should have no critical or serious a11y violations`,
      async ({ page }) => {
        await runA11yScan(page, path);
      },
    );
  }
});

authTest.describe("Accessibility / Authenticated Pages", () => {
  for (const { path, name } of AUTH_PAGES) {
    authTest(
      `${name} page should have no critical or serious a11y violations`,
      async ({ authenticatedPage }) => {
        await runA11yScan(authenticatedPage, path);
      },
    );
  }
});

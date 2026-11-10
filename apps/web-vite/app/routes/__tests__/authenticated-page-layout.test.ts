import { describe, expect, it } from "vite-plus/test";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";

const appRoot = join(__dirname, "..", "..");
const routesRoot = join(appRoot, "routes");

// Separator-agnostic so offenders print as bare file names on Windows too.
function routeName(file: string) {
  return relative(routesRoot, file);
}

function read(relativePath: string) {
  return readFileSync(join(appRoot, relativePath), "utf8");
}

function routeFiles() {
  return readdirSync(routesRoot)
    .filter(
      (file) =>
        (file.startsWith("_authenticated") || file.startsWith("_platform")) &&
        file.endsWith(".tsx"),
    )
    .map((file) => join(routesRoot, file));
}

describe("authenticated page layout contract", () => {
  it("provides shared page surface and header primitives", () => {
    const barrelPath = join(appRoot, "components/shell/PageSurface.tsx");
    const kitPath = join(appRoot, "components/shell/page-kit.tsx");

    expect(existsSync(barrelPath)).toBe(true);
    expect(existsSync(kitPath)).toBe(true);

    // Compatibility barrel re-exports from the official page kit.
    const barrel = readFileSync(barrelPath, "utf8");
    expect(barrel).toContain('from "./page-kit"');
    expect(barrel).toContain("PageSurface");
    expect(barrel).toContain("PageHeader");

    // Implementations live in page-kit (coss AppHeader pattern; rendering is covered by page-kit.test.tsx).
    const kit = readFileSync(kitPath, "utf8");
    expect(kit).toContain("export function PageSurface");
    expect(kit).toContain("export function PageHeader");
    expect(kit).toContain("font-heading text-2xl font-bold");
    expect(kit).not.toContain("tracking-");
  });

  it("uses the shared header primitives on core authenticated pages", () => {
    const corePages = [
      "routes/_authenticated._admin.patients.lazy.tsx",
      "routes/_authenticated._admin.tasks.lazy.tsx",
      "routes/_authenticated._admin.dashboard.lazy.tsx",
      "routes/_authenticated._admin.statistics.lazy.tsx",
      "routes/_authenticated._admin.engagement.reminders.lazy.tsx",
      "routes/_authenticated._admin.engagement.education.lazy.tsx",
      "routes/_authenticated._admin.referrals.lazy.tsx",
      "routes/_authenticated._admin.ai-insights.lazy.tsx",
      "routes/_authenticated._admin.ai-assistant.lazy.tsx",
      "routes/_authenticated._admin.settings.lazy.tsx",
      "routes/_authenticated._admin.compliance.audit-logs.lazy.tsx",
      "routes/_authenticated._admin.compliance.anonymization.lazy.tsx",
      "routes/_authenticated._admin.compliance.consents.lazy.tsx",
      "routes/_authenticated._provider.provider.lazy.tsx",
      "routes/_authenticated._provider.provider_.patients.lazy.tsx",
      "routes/_authenticated._provider.provider_.schedule.lazy.tsx",
      "routes/_authenticated._facilities.facilities.lazy.tsx",
      "routes/_authenticated._facilities.facilities_.beds.lazy.tsx",
      "routes/_authenticated._facilities.facilities.history.lazy.tsx",
      "routes/_authenticated._fulfillment.fulfillment.lazy.tsx",
      "routes/_authenticated._fulfillment.alerts.lazy.tsx",
      "routes/_authenticated._fulfillment.queue.lazy.tsx",
      "routes/_authenticated._fulfillment.inventory.lazy.tsx",
      "routes/_authenticated._platform.network.lazy.tsx",
      "routes/_platform.platform.lazy.tsx",
      "routes/_platform.platform.hospitals.lazy.tsx",
      "routes/_platform.platform.users.lazy.tsx",
      "routes/_platform.platform.settings.lazy.tsx",
    ];

    for (const page of corePages) {
      const source = read(page);

      expect(source, page).toContain("PageSurface");
      expect(source, page).toContain("PageHeader");
    }
  });

  it("keeps authenticated route files from owning raw page h1 elements", () => {
    const offenders = routeFiles().filter((file) => readFileSync(file, "utf8").includes("<h1"));

    expect(offenders.map(routeName)).toEqual([]);
  });

  it("uses PageSurface whenever a route owns a PageHeader", () => {
    const offenders = routeFiles().filter((file) => {
      const source = readFileSync(file, "utf8");
      return source.includes("<PageHeader") && !source.includes("<PageSurface");
    });

    expect(offenders.map(routeName)).toEqual([]);
  });

  it("keeps PageSurface-only routes limited to explicit detail workflow exceptions", () => {
    const allowed = ["_authenticated._admin.patients.$id.lazy.tsx"];
    const offenders = routeFiles()
      .filter((file) => {
        const source = readFileSync(file, "utf8");
        return source.includes("<PageSurface") && !source.includes("<PageHeader");
      })
      .map(routeName);

    expect(offenders).toEqual(allowed);
  });

  it("lets nested child pages own their route heading", () => {
    const parentPages = [
      "routes/_authenticated._admin.compliance.lazy.tsx",
      "routes/_authenticated._admin.patients.lazy.tsx",
      "routes/_authenticated._facilities.facilities.lazy.tsx",
      "routes/_authenticated._fulfillment.fulfillment.lazy.tsx",
      "routes/_platform.platform.lazy.tsx",
      "routes/_platform.platform.hospitals.lazy.tsx",
    ];

    for (const page of parentPages) {
      const source = read(page);

      expect(source, page).toContain("Outlet");
      expect(source, page).toContain("<Outlet />");
      expect(source, page).toContain("useRouterState");
    }
  });

  it("does not reintroduce route-level double padding before page headers", () => {
    const paddingPattern = /<PageSurface[^>]*className="[^"]*(?:\bp-6\b|\bpt-4\b|\bpt-6\b|\bpx-4\b|\bmt-6\b)[^"]*"/;
    const divPaddingPattern =
      /<div\s+className="[^"]*(?:\bp-6\b|\bp-4\b|\bpt-4\b|\bpt-6\b|\bpx-4\b|\bmt-6\b)[^"]*"[^>]*>\s*\n\s*<PageHeader/;
    const offenders = routeFiles().filter((file) => {
      const source = readFileSync(file, "utf8");
      return source.includes("PageHeader") && (paddingPattern.test(source) || divPaddingPattern.test(source));
    });

    expect(offenders.map(routeName)).toEqual([]);
  });

  it("keeps the admin schedule timeline title owned by the route header", () => {
    const routeSource = read("routes/_authenticated._admin.schedule.lazy.tsx");
    const scheduleSource = read("components/schedule/SchedulePageContent.tsx");

    expect(routeSource).toContain('<PageHeader title="Schedule"');
    expect(routeSource).toContain("SchedulePageContent");
    expect(scheduleSource).not.toContain("<h1");
    expect(scheduleSource).not.toContain("<h2");
  });

  it("keeps provider schedule title owned by the route header", () => {
    const routeSource = read("routes/_authenticated._provider.provider_.schedule.lazy.tsx");
    const headerSource = read("components/schedule/ScheduleHeader.tsx");

    expect(routeSource).toContain('title="Provider Schedule"');
    expect(headerSource).not.toContain("<h1");
  });

  it("keeps main authenticated PageHeader titles as plain text", () => {
    const pages = [
      "routes/_authenticated._admin.engagement.education.lazy.tsx",
      "routes/_authenticated._admin.referrals.lazy.tsx",
      "routes/_authenticated._admin.ai-insights.lazy.tsx",
      "routes/_authenticated._admin.ai-assistant.lazy.tsx",
      "routes/_authenticated._provider.provider.lazy.tsx",
      "routes/_authenticated._provider.provider_.schedule.lazy.tsx",
      "routes/_authenticated._admin.settings.lazy.tsx",
    ];

    for (const page of pages) {
      const source = read(page);

      expect(source, page).not.toMatch(/<PageHeader[\s\S]{0,160}title=\{/);
    }
  });

  it("keeps dashboard widget props resilient when overview data is missing", () => {
    const source = read("routes/_authenticated._admin.dashboard.lazy.tsx");

    expect(source).not.toContain("stats?.overview.");
    expect(source).toContain("stats?.overview?.occupiedBeds");
    expect(source).toContain("stats?.overview?.availableBeds");
    expect(source).toContain("stats?.overview?.occupancyCount");
  });
});

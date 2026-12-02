import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vite-plus/test";

import { dashboardChartBodyClass, dashboardListBodyClass } from "./DashboardCardShell";
import { WIDGET_REGISTRY } from "./widgets/registry";
import { DEFAULT_LAYOUT } from "../../lib/dashboard/useDashboardLayout";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

describe("dashboard panel geometry composition", () => {
  it("exports chart/list fill classes without uniform card-height coupling", () => {
    expect(dashboardChartBodyClass).toContain("flex-1");
    expect(dashboardChartBodyClass).toContain("min-h-0");
    expect(dashboardListBodyClass).toContain("flex-1");
    expect(dashboardListBodyClass).toContain("overflow-y-auto");
  });

  it("shell keeps shared flex column + flex-none toolbar", () => {
    const shell = readFileSync(path.join(__dirname, "DashboardCardShell.tsx"), "utf8");
    expect(shell).toContain("h-full min-h-0");
    expect(shell).toContain("flex min-h-0 flex-1 flex-col");
    expect(shell).toContain('data-slot="dashboard-inset-toolbar"');
    expect(shell).toContain("flex-none");
    expect(shell).not.toContain("dashboardPanelContentClass");
  });

  it("shell and KPI card are composed from coss CardFrame parts", () => {
    for (const file of ["DashboardCardShell.tsx", "widgets/KpiMetricCard.tsx"]) {
      const source = readFileSync(path.join(__dirname, file), "utf8");
      for (const part of ["<CardFrame", "<CardFrameHeader", "<CardFrameTitle", "<Card ", "<CardFrameFooter"]) {
        expect(source, `${file} uses ${part}`).toContain(part);
      }
    }
  });

  it("no dashboard file uses the deleted Luma surface helpers or hand-made panel surfaces", () => {
    expect(existsSync(path.join(__dirname, "dashboard-surface.ts"))).toBe(false);
    // The card shells, the grid and every widget body (WidgetPicker / EditModeToolbar are
    // dialogs and chrome outside the card surfaces).
    const files = [
      "DashboardCardShell.tsx",
      "DashboardGrid.tsx",
      "DashboardGridItem.tsx",
      "DashboardEmptyState.tsx",
      "KpiMiniBars.tsx",
      "AverageWaitTimeCard.tsx",
      "DepartmentOccupancyCard.tsx",
      "DepartmentRevenueCard.tsx",
      "InpatientOverviewCard.tsx",
      ...readdirSync(path.join(__dirname, "widgets"))
        .filter((f) => f.endsWith(".tsx") && !f.includes(".test."))
        .map((f) => `widgets/${f}`),
    ];
    for (const file of files) {
      const source = readFileSync(path.join(__dirname, file), "utf8");
      expect(source, file).not.toMatch(/dashboard-surface|dashboard(Outer|Inset)SurfaceClass/);
      expect(source, file).not.toMatch(/\brounded-(t-|b-)?4xl\b/);
      // Hand-made hairlines and translucent washes: coss Card/Frame own borders and fills.
      expect(source, file).not.toMatch(/\bborder-border\/\d+/);
      expect(source, file).not.toMatch(/\bbg-(muted|card)\/\d+/);
      expect(source, file).not.toMatch(/\btracking-/);
    }
  });

  it("does not apply forced h=2 layout clamping in DashboardGrid", () => {
    const grid = readFileSync(path.join(__dirname, "DashboardGrid.tsx"), "utf8");
    expect(grid).not.toContain("applyLayoutConstraints");
    expect(grid).not.toContain("layout-constraints");
  });

  it("DEFAULT_LAYOUT v7 removes the oversized desktop occupancy span", () => {
    expect(DEFAULT_LAYOUT.version).toBe(7);
    const lg = Object.fromEntries(DEFAULT_LAYOUT.layouts.lg.map((i) => [i.i, i.h]));
    expect(lg["department-occupancy"]).toBe(2);
    expect(lg["inpatient-overview"]).toBe(2);
    expect(lg["average-wait-time"]).toBe(2);
    expect(lg["department-revenue"]).toBe(2);
    expect(lg["alerts-feed"]).toBe(2);
    const md = Object.fromEntries(DEFAULT_LAYOUT.layouts.md!.map((i) => [i.i, i.h]));
    expect(md["inpatient-overview"]).toBe(1);
    expect(md["average-wait-time"]).toBe(1);
    expect(md["department-revenue"]).toBe(1);
  });

  it("chart widgets fill remaining height without fixed max chart strip", () => {
    const wait = readFileSync(path.join(__dirname, "AverageWaitTimeCard.tsx"), "utf8");
    const inpatient = readFileSync(path.join(__dirname, "InpatientOverviewCard.tsx"), "utf8");
    const revenue = readFileSync(path.join(__dirname, "DepartmentRevenueCard.tsx"), "utf8");

    expect(wait).toContain("dashboardChartBodyClass");
    expect(inpatient).toContain("dashboardChartBodyClass");
    expect(inpatient).toContain('ResponsiveContainer width="100%" height="100%"');
    expect(revenue).toContain("dashboardChartBodyClass");
    expect(revenue).not.toContain("max-h-[200px]");
  });

  it("list widgets use scrollable body class on list region", () => {
    for (const file of [
      "widgets/AlertsFeedWidget.tsx",
      "widgets/RecentActivityWidget.tsx",
      "widgets/MedicationHistoryWidget.tsx",
      "widgets/LabResultsWidget.tsx",
      "widgets/InventoryAlertWidget.tsx",
      "widgets/HealthEducationWidget.tsx",
      "DepartmentOccupancyCard.tsx",
    ] as const) {
      const source = readFileSync(path.join(__dirname, file), "utf8");
      expect(source, file).toContain("dashboardListBodyClass");
    }
  });

  it("registry still has exactly 15 widgets with pre-task min heights for compact charts", () => {
    expect(WIDGET_REGISTRY).toHaveLength(15);
    const wait = WIDGET_REGISTRY.find((w) => w.id === "average-wait-time")!;
    expect(wait.minSize.h).toBe(1);
    expect(wait.defaultSize.h).toBe(1);
    const occ = WIDGET_REGISTRY.find((w) => w.id === "department-occupancy")!;
    expect(occ.minSize.h).toBe(2);
  });
});

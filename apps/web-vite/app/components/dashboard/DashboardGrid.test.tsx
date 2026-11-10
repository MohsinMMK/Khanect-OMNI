import { describe, expect, it, vi } from "vite-plus/test";
import type { DashboardLayoutValue } from "@khanect/data-layer";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderToStaticMarkup } from "react-dom/server";
import { Card } from "@khanect/ui";

import { DashboardGrid } from "./DashboardGrid";
import { StatCard } from "../shell/page-kit";
import { renderWithProviders, screen } from "../../test/utils";
import { WIDGET_REGISTRY } from "./widgets/registry";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function renderDashboard(ui: React.ReactElement) {
  return renderWithProviders(ui);
}

vi.mock("@tanstack/react-router", () => ({
  Link: ({
    to,
    children,
    className,
    ...rest
  }: {
    to: string;
    children?: React.ReactNode;
    className?: string;
  }) => (
    <a href={to} className={className} {...rest}>
      {children}
    </a>
  ),
}));

vi.mock("react-grid-layout", async () => {
  const actual = await vi.importActual("../../test/mocks/react-grid-layout");
  return actual;
});

vi.mock("../../lib/a11y/useReducedMotion", () => ({
  useReducedMotion: () => false,
}));

vi.mock("../dashboard/AverageWaitTimeCard", () => ({
  AverageWaitTimeCard: () => <div data-testid="average-wait-time-mock">AverageWaitTimeCard</div>,
}));

const MOCK_LAYOUT: DashboardLayoutValue = {
  version: 1,
  layouts: {
    lg: [
      { i: "patient-count", x: 0, y: 0, w: 1, h: 1 },
      { i: "average-wait-time", x: 0, y: 1, w: 1, h: 1 },
    ],
  },
  visibleWidgets: ["patient-count", "average-wait-time"],
};

const WIDGET_PROPS = {
  "bed-availability": { availability: "68 / 120" },
  "average-wait-time": {
    data: {
      "this-week": [{ label: "M", minutes: 180 }],
      "last-week": [{ label: "M", minutes: 120 }],
      "last-month": [{ label: "Wk1", minutes: 210 }],
    },
  },
};

const DASHBOARD_WIDGET_BODY_FILES = [
  "./AverageWaitTimeCard.tsx",
  "./DepartmentOccupancyCard.tsx",
  "./DepartmentRevenueCard.tsx",
  "./InpatientOverviewCard.tsx",
  "./widgets/AlertsFeedWidget.tsx",
  "./widgets/HealthEducationWidget.tsx",
  "./widgets/InventoryAlertWidget.tsx",
  "./widgets/LabResultsWidget.tsx",
  "./widgets/MedicationHistoryWidget.tsx",
  "./widgets/PatientVitalsWidget.tsx",
  "./widgets/RecentActivityWidget.tsx",
] as const;

const DASHBOARD_WIDGET_SHELL_FILES = [
  "./widgets/KpiMetricCard.tsx",
  ...DASHBOARD_WIDGET_BODY_FILES,
] as const;

describe("DashboardGrid", () => {
  it("renders visible widgets", () => {
    renderDashboard(
      <DashboardGrid
        layout={MOCK_LAYOUT}
        isEditing={false}
        onLayoutChange={vi.fn()}
        widgetProps={WIDGET_PROPS}
      />,
    );

    expect(screen.getAllByText("Total Patients").length).toBeGreaterThan(0);
    expect(screen.getByTestId("average-wait-time-mock")).toBeTruthy();
  });

  it("shows edit controls when isEditing is true", () => {
    renderDashboard(
      <DashboardGrid
        layout={MOCK_LAYOUT}
        isEditing={true}
        onLayoutChange={vi.fn()}
        widgetProps={WIDGET_PROPS}
      />,
    );

    expect(screen.getAllByLabelText(/Drag to move/i).length).toBeGreaterThan(0);
    expect(screen.getAllByLabelText(/Remove/i).length).toBeGreaterThan(0);
  });

  it("has an aria-live region for announcements", () => {
    renderDashboard(
      <DashboardGrid
        layout={MOCK_LAYOUT}
        isEditing={false}
        onLayoutChange={vi.fn()}
        widgetProps={WIDGET_PROPS}
      />,
    );

    const liveRegion = screen.getByRole("status");
    expect(liveRegion.getAttribute("aria-live")).toBe("polite");
  });

  it("keeps dashboard rows stable and lets the widget area scroll", () => {
    const { container } = renderDashboard(
      <DashboardGrid
        layout={MOCK_LAYOUT}
        isEditing={false}
        onLayoutChange={vi.fn()}
        widgetProps={WIDGET_PROPS}
      />,
    );

    // Dense reference KPI height (~150px) at default desktop container width.
    expect(screen.getByTestId("react-grid-layout").getAttribute("data-row-height")).toBe("150");
    expect(container.querySelector("[data-dashboard-grid-scroll]")?.className).toContain(
      "overflow-y-auto",
    );
  });

  it("uses dashboard shell or KPI composition without nested secondary shells", () => {
    for (const file of DASHBOARD_WIDGET_SHELL_FILES) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");

      expect(source, `${file} should not use nested secondary shell`).not.toContain(
        "bg-secondary p-1",
      );
      expect(source, `${file} should not nest a second card surface`).not.toContain(
        "rounded-3xl bg-card",
      );
    }

    const kpiFile = DASHBOARD_WIDGET_SHELL_FILES[0];
    const kpi = readFileSync(new URL(kpiFile, import.meta.url), "utf8");
    expect(kpiFile).toBe("./widgets/KpiMetricCard.tsx");
    expect(kpi).toContain("KpiMiniBars");
    expect(kpi).toContain('data-kind="dashboard-kpi-card"');
    expect(kpi).toContain("<CardFrame");

    // Non-KPI widgets use DashboardCardShell (Card slots live inside the shell).
    for (const file of DASHBOARD_WIDGET_SHELL_FILES.slice(1)) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");
      expect(source, `${file} should use DashboardCardShell`).toContain("DashboardCardShell");
    }
  });

  it("registry maps every widget to an existing module href", () => {
    const registry = readFileSync(path.resolve(__dirname, "widgets/registry.ts"), "utf8");
    for (const id of [
      "patient-count",
      "staff-count",
      "appointments-today",
      "bed-availability",
      "department-occupancy",
      "inpatient-overview",
      "average-wait-time",
      "department-revenue",
      "alerts-feed",
      "recent-activity",
      "patient-vitals",
      "medication-history",
      "lab-results",
      "inventory-alerts",
      "health-education",
    ]) {
      expect(registry).toContain(`id: "${id}"`);
    }
    expect(registry).toContain('href: "/patients"');
    expect(registry).toContain('href: "/inventory"');
    expect(registry).toContain('href: "/engagement/education"');
  });

  it("audits all 15 registered widgets for shell migration and href wiring", () => {
    expect(WIDGET_REGISTRY).toHaveLength(15);

    const kpiIds = new Set([
      "patient-count",
      "staff-count",
      "appointments-today",
      "bed-availability",
    ]);

    const componentSourceById: Record<string, string> = {
      "patient-count": "widgets/PatientCountWidget.tsx",
      "staff-count": "widgets/StaffCountWidget.tsx",
      "appointments-today": "widgets/AppointmentsTodayWidget.tsx",
      "bed-availability": "widgets/BedAvailabilityWidget.tsx",
      "department-occupancy": "DepartmentOccupancyCard.tsx",
      "inpatient-overview": "InpatientOverviewCard.tsx",
      "average-wait-time": "AverageWaitTimeCard.tsx",
      "department-revenue": "DepartmentRevenueCard.tsx",
      "alerts-feed": "widgets/AlertsFeedWidget.tsx",
      "recent-activity": "widgets/RecentActivityWidget.tsx",
      "patient-vitals": "widgets/PatientVitalsWidget.tsx",
      "medication-history": "widgets/MedicationHistoryWidget.tsx",
      "lab-results": "widgets/LabResultsWidget.tsx",
      "inventory-alerts": "widgets/InventoryAlertWidget.tsx",
      "health-education": "widgets/HealthEducationWidget.tsx",
    };

    for (const def of WIDGET_REGISTRY) {
      expect(def.href, `${def.id} must declare href`).toMatch(/^\//);
      expect(def.href.length).toBeGreaterThan(1);
      expect(def.kind === "kpi" || def.kind === "panel", `${def.id} kind`).toBe(true);
      expect(kpiIds.has(def.id) ? def.kind === "kpi" : def.kind === "panel").toBe(true);

      const rel = componentSourceById[def.id];
      expect(rel, `${def.id} source path`).toBeTruthy();
      const source = readFileSync(path.resolve(__dirname, rel), "utf8");
      expect(source, `${def.id} accepts href prop`).toContain("href");

      if (kpiIds.has(def.id)) {
        expect(source, `${def.id} uses KpiMetricCard`).toContain("KpiMetricCard");
      } else {
        expect(source, `${def.id} uses DashboardCardShell`).toContain("DashboardCardShell");
      }
    }

    const gridSource = readFileSync(path.resolve(__dirname, "DashboardGrid.tsx"), "utf8");
    expect(gridSource).toContain("lg: 920");
    expect(gridSource).toContain("measureBeforeMount: true");
    expect(gridSource).toContain("initialWidth: 0");
    expect(gridSource).toContain("mounted && width > 0");
    expect(gridSource).toContain("if (!isEditing) return");
    expect(gridSource).toContain("showOverflowMenu");
    expect(gridSource).toContain('def.kind !== "kpi"');

    // KPI primitive + shell use TanStack Link via DashboardPrimaryLink.
    const primary = readFileSync(path.resolve(__dirname, "DashboardPrimaryLink.tsx"), "utf8");
    expect(primary).toContain("@tanstack/react-router");
    expect(primary).toContain("Link");
    expect(primary).not.toMatch(/return \(\s*<a /);
  });

  it("default Card and StatCard keep the coss Card shadow outside the dashboard", () => {
    const defaultCard = renderToStaticMarkup(<Card>Default</Card>);
    expect(defaultCard).toContain("shadow-xs/5");
    expect(defaultCard).not.toContain("shadow-none");

    const defaultStat = renderToStaticMarkup(<StatCard title="KPI" value="10" />);
    expect(defaultStat).toContain('data-slot="card"');
    expect(defaultStat).toContain("shadow-xs/5");
    expect(defaultStat).not.toContain("shadow-none");
  });

  it("renders panel widgets and KPIs as coss CardFrames inside their grid cells", () => {
    const { container } = renderDashboard(
      <DashboardGrid
        layout={{
          version: 1,
          layouts: {
            lg: [
              { i: "patient-count", x: 0, y: 0, w: 1, h: 1 },
              { i: "recent-activity", x: 1, y: 0, w: 1, h: 2 },
            ],
          },
          visibleWidgets: ["patient-count", "recent-activity"],
        }}
        isEditing={false}
        onLayoutChange={vi.fn()}
        widgetProps={WIDGET_PROPS}
      />,
    );

    const kpi = container.querySelector('[data-kind="dashboard-kpi-card"]');
    const panel = container.querySelector('[data-kind="dashboard-card"]');
    expect(kpi, "KPI widget frame").not.toBeNull();
    expect(panel, "panel widget frame (DashboardCardShell)").not.toBeNull();
    expect(panel!.textContent).toContain("Recent Activity");

    for (const [name, frame] of [
      ["KPI", kpi!],
      ["panel", panel!],
    ] as const) {
      expect(frame.getAttribute("data-slot"), `${name} is a coss CardFrame`).toBe("card-frame");
      expect(frame.querySelector(':scope > [data-slot="card-frame-header"]'), `${name} frame header`).not.toBeNull();
      expect(frame.querySelector(':scope > [data-slot="card"]'), `${name} inner Card`).not.toBeNull();

      // Both layers of DashboardGridItem fill the grid cell, so the frame's h-full resolves:
      // the inner content div (frame.parentElement) and the item root (its parent).
      const inner = frame.parentElement!;
      const itemRoot = inner.parentElement!;
      for (const [layer, el] of [
        ["inner content div", inner],
        ["grid item root", itemRoot],
      ] as const) {
        const classes = el.className.split(/\s+/);
        expect(classes, `${name} ${layer} h-full`).toContain("h-full");
        expect(classes, `${name} ${layer} min-h-0`).toContain("min-h-0");
      }
      // The item root is the wrapper that also hosts the edit Toolbar / overflow menu.
      expect(itemRoot.className.split(/\s+/), `${name} grid item root`).toContain("relative");
    }
  });

  it("DashboardGridItem keeps the edit focus ring at the CardFrame radius", () => {
    const gridItem = readFileSync(path.resolve(__dirname, "DashboardGridItem.tsx"), "utf8");
    expect(gridItem).toContain("ring-2 ring-primary/25");
    expect(gridItem).toContain("rounded-2xl");
    expect(gridItem).not.toMatch(/rounded-4xl/);
    expect(gridItem).not.toContain("*:data-[slot=card]");
    expect(gridItem).not.toContain("bg-linear-to-t");
    expect(gridItem).not.toContain("from-primary/5");
  });

  it("puts the edit controls in a coss Toolbar while editing, the overflow menu otherwise", async () => {
    const editing = renderDashboard(
      <DashboardGrid
        layout={MOCK_LAYOUT}
        isEditing={true}
        onLayoutChange={vi.fn()}
        widgetProps={WIDGET_PROPS}
      />,
    );
    const toolbars = editing.container.querySelectorAll('[data-slot="toolbar"]');
    expect(toolbars.length).toBe(2);
    for (const toolbar of toolbars) {
      expect(toolbar.querySelector(".drag-handle")).not.toBeNull();
      expect(toolbar.querySelector('[aria-label^="Remove "]')).not.toBeNull();
      expect(toolbar.querySelector('[aria-label="Move left"]')).not.toBeNull();
    }
    expect(editing.container.querySelectorAll(".react-resizable-handle").length).toBe(2);
    expect(editing.container.querySelector('[data-slot="dashboard-card-overflow"]')).toBeNull();
    editing.unmount();

    const viewing = renderDashboard(
      <DashboardGrid
        layout={{
          version: 1,
          layouts: { lg: [{ i: "recent-activity", x: 0, y: 0, w: 1, h: 2 }] },
          visibleWidgets: ["recent-activity"],
        }}
        isEditing={false}
        onLayoutChange={vi.fn()}
        widgetProps={WIDGET_PROPS}
      />,
    );
    expect(viewing.container.querySelector('[data-slot="toolbar"]')).toBeNull();
    expect(viewing.container.querySelector(".react-resizable-handle")).toBeNull();
    expect(screen.getByRole("button", { name: "Recent Activity options" })).toBeInTheDocument();
  });

  it("removes a widget from the edit toolbar", async () => {
    const onLayoutChange = vi.fn();
    renderDashboard(
      <DashboardGrid
        layout={MOCK_LAYOUT}
        isEditing={true}
        onLayoutChange={onLayoutChange}
        widgetProps={WIDGET_PROPS}
      />,
    );
    screen.getByRole("button", { name: "Remove Total Patients" }).click();
    expect(onLayoutChange).toHaveBeenCalledWith(
      expect.objectContaining({ visibleWidgets: ["average-wait-time"] }),
    );
  });
});

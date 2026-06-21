import { describe, expect, it, vi } from "vite-plus/test";
import type { DashboardLayoutValue } from "@khanect/data-layer";
import { readFileSync } from "node:fs";

import { DashboardGrid } from "./DashboardGrid";
import { renderWithProviders, screen } from "../../test/utils";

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
    renderWithProviders(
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
    renderWithProviders(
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
    renderWithProviders(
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
    const { container } = renderWithProviders(
      <DashboardGrid
        layout={MOCK_LAYOUT}
        isEditing={false}
        onLayoutChange={vi.fn()}
        widgetProps={WIDGET_PROPS}
      />,
    );

    expect(screen.getByTestId("react-grid-layout").getAttribute("data-row-height")).toBe("168");
    expect(container.querySelector("[data-dashboard-grid-scroll]")?.className).toContain(
      "overflow-y-auto",
    );
  });

  it("uses compact p-1 spacing for dashboard widget outer shells", () => {
    for (const file of DASHBOARD_WIDGET_BODY_FILES) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");

      expect(source, `${file} should not use wide outer widget shell padding`).not.toContain(
        "bg-secondary p-1.5",
      );
      expect(source, `${file} should use compact outer widget shell padding`).toContain(
        "bg-secondary p-1",
      );
    }
  });

  it("keeps dashboard widget bodies from drawing a second nested border", () => {
    for (const file of DASHBOARD_WIDGET_SHELL_FILES) {
      const source = readFileSync(new URL(file, import.meta.url), "utf8");

      expect(source, `${file} should use a single outer widget border`).not.toContain(
        "rounded-3xl border border-border bg-card",
      );
    }
  });

  it("keeps top-row KPI cards aligned with the other dashboard widget structure", () => {
    const file = "./widgets/KpiMetricCard.tsx";
    const source = readFileSync(new URL(file, import.meta.url), "utf8");

    expect(source).toContain("CardHeader");
    expect(source).toContain("CardTitle");
    expect(source).toContain("bg-secondary p-1");
    expect(source).toContain("rounded-3xl bg-card");
    expect(source).not.toContain("bg-card p-0");
  });
});

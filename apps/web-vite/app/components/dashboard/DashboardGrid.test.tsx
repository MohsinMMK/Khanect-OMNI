import { describe, expect, it, vi } from "vite-plus/test";
import type { DashboardLayoutValue } from "@khanect/data-layer";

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
});

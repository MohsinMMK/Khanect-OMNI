import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

import { WidgetPicker } from "./WidgetPicker";

describe("WidgetPicker", () => {
  it("renders all widget options", () => {
    render(
      <WidgetPicker
        open={true}
        onOpenChange={vi.fn()}
        visibleWidgets={["stats-row"]}
        onToggleWidget={vi.fn()}
      />,
    );

    expect(screen.getByText("Overview Stats")).toBeTruthy();
    expect(screen.getByText("Department Occupancy")).toBeTruthy();
    expect(screen.getByText("Inpatient Trend")).toBeTruthy();
    expect(screen.getByText("Avg. Wait Time")).toBeTruthy();
    expect(screen.getByText("Department Revenue")).toBeTruthy();
  });

  it("calls onToggleWidget when a switch is clicked", async () => {
    const onToggle = vi.fn();
    render(
      <WidgetPicker
        open={true}
        onOpenChange={vi.fn()}
        visibleWidgets={["stats-row"]}
        onToggleWidget={onToggle}
      />,
    );

    const switches = screen.getAllByRole("switch");
    await userEvent.click(switches[1]);
    expect(onToggle).toHaveBeenCalledWith("department-occupancy");
  });

  it("disables removing the last visible widget", () => {
    render(
      <WidgetPicker
        open={true}
        onOpenChange={vi.fn()}
        visibleWidgets={["stats-row"]}
        onToggleWidget={vi.fn()}
      />,
    );

    const statsRowSwitch = screen.getByLabelText("Show Overview Stats");
    expect(statsRowSwitch.getAttribute("aria-disabled")).toBe("true");
  });
});

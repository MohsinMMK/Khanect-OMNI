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
        visibleWidgets={["patient-count"]}
        onToggleWidget={vi.fn()}
      />,
    );

    expect(screen.getByText("Total Patients")).toBeTruthy();
    expect(screen.getByText("Total Staff")).toBeTruthy();
    expect(screen.getByText("Today's Appointments")).toBeTruthy();
    expect(screen.getByText("Bed Availability")).toBeTruthy();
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
        visibleWidgets={["patient-count"]}
        onToggleWidget={onToggle}
      />,
    );

    const switches = screen.getAllByRole("switch");
    await userEvent.click(switches[1]);
    expect(onToggle).toHaveBeenCalledWith("staff-count");
  });

  it("disables removing the last visible widget", () => {
    render(
      <WidgetPicker
        open={true}
        onOpenChange={vi.fn()}
        visibleWidgets={["patient-count"]}
        onToggleWidget={vi.fn()}
      />,
    );

    const patientSwitch = screen.getByLabelText("Show Total Patients");
    expect(patientSwitch.getAttribute("aria-disabled")).toBe("true");
  });
});

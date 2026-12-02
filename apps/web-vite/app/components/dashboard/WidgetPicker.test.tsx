import { render, screen, within } from "@testing-library/react";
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
    expect(onToggle).toHaveBeenCalledTimes(1);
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

  it("renders as a right-side coss drawer with title, description and close button", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <WidgetPicker
        open={true}
        onOpenChange={onOpenChange}
        visibleWidgets={["patient-count"]}
        onToggleWidget={vi.fn()}
      />,
    );

    const drawer = screen.getByRole("dialog", { name: "Add widgets" });
    expect(drawer).toHaveAttribute("data-slot", "drawer-popup");
    expect(drawer.className).toContain("sm:max-w-[360px]");
    expect(within(drawer).getByText(/Show or hide dashboard widgets/)).toBeInTheDocument();

    await user.click(within(drawer).getByRole("button", { name: "Close" }));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
  });

  it("filters widgets by search and can clear the search", async () => {
    const user = userEvent.setup();
    render(
      <WidgetPicker
        open={true}
        onOpenChange={vi.fn()}
        visibleWidgets={["patient-count"]}
        onToggleWidget={vi.fn()}
      />,
    );

    await user.type(screen.getByPlaceholderText("Search widgets..."), "staff");
    expect(screen.getByText("Total Staff")).toBeInTheDocument();
    expect(screen.queryByText("Total Patients")).not.toBeInTheDocument();

    await user.clear(screen.getByPlaceholderText("Search widgets..."));
    await user.type(screen.getByPlaceholderText("Search widgets..."), "zzz");
    expect(screen.getByText(/No widgets match/)).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getByText("Total Patients")).toBeInTheDocument();
  });

  it("searches through a coss InputGroup with a search addon", () => {
    render(
      <WidgetPicker open={true} onOpenChange={vi.fn()} visibleWidgets={["patient-count"]} onToggleWidget={vi.fn()} />,
    );
    const search = screen.getByRole("searchbox", { name: "Search widgets" });
    const group = search.closest('[data-slot="input-group"]');
    expect(group).not.toBeNull();
    expect(group!.querySelector('[data-slot="input-group-addon"] svg')).not.toBeNull();
  });

  it("shows no matches as a coss Empty with a coss Button to clear the search", async () => {
    const user = userEvent.setup();
    const { baseElement } = render(
      <WidgetPicker open={true} onOpenChange={vi.fn()} visibleWidgets={["patient-count"]} onToggleWidget={vi.fn()} />,
    );
    await user.type(screen.getByPlaceholderText("Search widgets..."), "zzz");
    const empty = baseElement.querySelector('[data-slot="empty"]');
    expect(empty).not.toBeNull();
    expect(within(empty as HTMLElement).getByText(/No widgets match/)).toBeInTheDocument();
    expect(within(empty as HTMLElement).getByRole("button", { name: "Clear search" })).toHaveAttribute(
      "data-slot",
      "button",
    );
  });

  it("makes each widget row a coss switch card: clicking its label toggles the widget", async () => {
    const user = userEvent.setup();
    const onToggle = vi.fn();
    render(
      <WidgetPicker open={true} onOpenChange={vi.fn()} visibleWidgets={["patient-count"]} onToggleWidget={onToggle} />,
    );
    const title = screen.getByText("Total Staff");
    const row = title.closest('[data-slot="label"]');
    expect(row).not.toBeNull();
    expect(row!.className).not.toMatch(/border-border\//);
    await user.click(title);
    expect(onToggle).toHaveBeenCalledWith("staff-count");
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});

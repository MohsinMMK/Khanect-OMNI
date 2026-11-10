import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { ScheduleHeader } from "./ScheduleHeader";
import { formatRangeForView } from "./schedule-utils";

function renderHeader(overrides: Partial<React.ComponentProps<typeof ScheduleHeader>> = {}) {
  return render(
    <ScheduleHeader
      view="week"
      onViewChange={vi.fn()}
      anchor={new Date("2026-11-10T09:00:00")}
      onAnchorChange={vi.fn()}
      search=""
      onSearchChange={vi.fn()}
      statusFilter="all"
      onStatusChange={vi.fn()}
      providerFilter=""
      onProviderChange={vi.fn()}
      patientFilter=""
      onPatientChange={vi.fn()}
      providerOptions={[{ id: "prov-1", label: "Dr. Rao" }]}
      patientOptions={[{ id: "pat-1", label: "Ravi Kumar" }]}
      totalEvents={3}
      {...overrides}
    />,
  );
}

const classesOf = (element: Element) => element.className.split(/\s+/);

describe("ScheduleHeader filter popover", () => {
  it("spaces its sections inside the coss popover viewport without doubling the padding", async () => {
    const user = userEvent.setup();
    renderHeader();

    await user.click(screen.getByRole("button", { name: /Filters/ }));

    const heading = await screen.findByRole("heading", { name: "Refine results" });
    const popup = heading.closest('[data-slot="popover-popup"]');
    const viewport = heading.closest('[data-slot="popover-viewport"]');
    expect(popup).not.toBeNull();
    expect(viewport).not.toBeNull();

    // The coss Viewport already pads the content; padding on the popup doubles it.
    expect(classesOf(popup!).some((cls) => /^p[xy]?-\d/.test(cls))).toBe(false);

    // Children live in the Viewport, so the section stack (the nearest element holding
    // the header and the last section) needs its own flex column.
    const patientSelect = screen.getByRole("combobox", { name: "Filter by patient" });
    let sectionStack: Element = heading;
    while (!sectionStack.contains(patientSelect)) sectionStack = sectionStack.parentElement!;
    expect(viewport!.contains(sectionStack)).toBe(true);
    expect(classesOf(sectionStack)).toEqual(expect.arrayContaining(["flex", "flex-col", "gap-4"]));
    expect(sectionStack.children.length).toBe(4);
    expect(
      sectionStack.contains(screen.getByRole("combobox", { name: "Filter by provider" })),
    ).toBe(true);

    // Each label + control section is a real column so its gap applies too.
    for (const section of Array.from(sectionStack.children).slice(1)) {
      expect(classesOf(section)).toEqual(expect.arrayContaining(["flex", "flex-col", "gap-1.5"]));
    }
  });
});

describe("ScheduleHeader navigation", () => {
  it("steps by the current view through the shared CalendarNav and shows its range", async () => {
    const user = userEvent.setup();
    const onAnchorChange = vi.fn();
    renderHeader({ onAnchorChange });

    expect(screen.getByText(formatRangeForView("week", new Date("2026-11-10T09:00:00")))).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Next week" }));
    expect(onAnchorChange).toHaveBeenLastCalledWith(new Date("2026-11-17T09:00:00"));
    await user.click(screen.getByRole("button", { name: "Previous week" }));
    expect(onAnchorChange).toHaveBeenLastCalledWith(new Date("2026-11-03T09:00:00"));
    expect(screen.getByRole("button", { name: "Today" })).toHaveAttribute("data-slot", "button");
  });

  it("switches views with the coss tabs", async () => {
    const user = userEvent.setup();
    const onViewChange = vi.fn();
    renderHeader({ onViewChange });

    await user.click(screen.getByRole("tab", { name: "Month" }));
    expect(onViewChange).toHaveBeenCalledWith("month");
  });
});

describe("ScheduleHeader status filter", () => {
  it("filters by status with coss toggles that report which one is pressed", async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn();
    renderHeader({ statusFilter: "cancelled", onStatusChange });

    await user.click(screen.getByRole("button", { name: /Filters/ }));
    const cancelled = await screen.findByRole("button", { name: "Cancelled" });
    expect(cancelled).toHaveAttribute("data-slot", "toggle");
    expect(cancelled).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "All" })).toHaveAttribute("aria-pressed", "false");

    await user.click(screen.getByRole("button", { name: "Confirmed" }));
    expect(onStatusChange).toHaveBeenLastCalledWith("confirmed");
  });

  it("goes back to all statuses when the pressed toggle is released", async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn();
    renderHeader({ statusFilter: "cancelled", onStatusChange });

    await user.click(screen.getByRole("button", { name: /Filters/ }));
    await user.click(await screen.findByRole("button", { name: "Cancelled" }));
    expect(onStatusChange).toHaveBeenLastCalledWith("all");
  });
});

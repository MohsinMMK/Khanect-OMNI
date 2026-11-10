import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { ScheduleHeader } from "./ScheduleHeader";

function renderHeader() {
  return render(
    <ScheduleHeader
      view="week"
      onViewChange={vi.fn()}
      anchor={new Date("2026-11-10T09:00:00")}
      onAnchorChange={vi.fn()}
      onTodayClick={vi.fn()}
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

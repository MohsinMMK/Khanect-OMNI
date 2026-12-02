import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";

import {
  DepartmentOccupancyCard,
  OCCUPANCY_VIEW_OPTIONS,
} from "./DepartmentOccupancyCard";

const DEPTS = [
  { name: "ICU", occupancy: 84, detail: "21 / 25 beds", category: "critical" as const },
  { name: "Emergency", occupancy: 68, detail: "34 / 50 beds", category: "critical" as const },
  { name: "Surgery", occupancy: 72, detail: "18 / 25 beds", category: "general" as const },
  { name: "Pediatrics", occupancy: 56, detail: "14 / 25 beds", category: "pediatrics" as const },
];

describe("DepartmentOccupancyCard", () => {
  it("renders the occupancy summary and department details", () => {
    const { container } = render(
      <DepartmentOccupancyCard
        occupancy={22}
        comparisonLabel="from yesterday"
        departments={DEPTS}
      />,
    );

    expect(screen.getByText("Department Occupancy")).toBeInTheDocument();
    expect(screen.getByText("22%")).toBeInTheDocument();
    expect(screen.getByText("from yesterday")).toBeInTheDocument();
    expect(screen.getByText("Departments")).toBeInTheDocument();
    expect(screen.getByText("ICU")).toBeInTheDocument();
    expect(screen.getByText("21 / 25 beds")).toBeInTheDocument();
    expect(screen.getByText("84%")).toBeInTheDocument();
    // View filter is inset toolbar, not outer header action.
    expect(container.querySelector("[data-slot='dashboard-inset-toolbar']")).toBeInTheDocument();
    expect(container.querySelector("[data-slot='card-action']")).toBeNull();
    expect(screen.getByRole("combobox", { name: "Department view" })).toBeInTheDocument();
  });

  it("shows initial selected view label (All Departments) and every option", async () => {
    const user = userEvent.setup();
    render(
      <DepartmentOccupancyCard
        occupancy={22}
        comparisonLabel="from yesterday"
        departments={DEPTS}
      />,
    );

    const trigger = screen.getByRole("combobox", { name: "Department view" });
    expect(trigger).toHaveAttribute("data-size", "sm");
    expect(trigger).toHaveTextContent("All Departments");
    expect(trigger).not.toHaveTextContent(/^all$/i);
    expect(trigger.className).not.toMatch(/w-\[8\.5rem\]|w-\[9\.5rem\]/);

    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    for (const opt of OCCUPANCY_VIEW_OPTIONS) {
      expect(within(listbox).getByRole("option", { name: opt.label })).toBeInTheDocument();
    }

    await user.click(within(listbox).getByRole("option", { name: "Pediatrics" }));
    expect(trigger).toHaveTextContent("Pediatrics");
  });

  it("renders the gauge as multiple pill segments with gaps", () => {
    const { container } = render(
      <DepartmentOccupancyCard
        occupancy={22}
        comparisonLabel="from yesterday"
        departments={[{ name: "ICU", occupancy: 84, detail: "21 / 25 beds" }]}
      />,
    );

    expect(container.querySelectorAll("[data-segment='department-gauge-pill']")).toHaveLength(24);
  });

  it("fills gauge segments with the primary token and an opacity step, never color-mix", () => {
    const { container } = render(
      <DepartmentOccupancyCard occupancy={50} comparisonLabel="from yesterday" departments={DEPTS} />,
    );
    const pills = Array.from(container.querySelectorAll("[data-segment='department-gauge-pill']"));
    const active = pills.filter((pill) => pill.getAttribute("fill") === "var(--primary)");
    expect(active).toHaveLength(12);
    expect(active[0].getAttribute("fill-opacity")).toBe("1");
    expect(active[11].getAttribute("fill-opacity")).toBe("0.45");
    const idle = pills.filter((pill) => pill.getAttribute("fill") === "var(--muted)");
    expect(idle).toHaveLength(12);
    expect(idle[0].getAttribute("fill-opacity")).toBeNull();
    expect(container.innerHTML).not.toContain("color-mix");
  });

  it("sets department detail in the coss xs size, not an arbitrary pixel size", () => {
    render(<DepartmentOccupancyCard occupancy={22} comparisonLabel="from yesterday" departments={DEPTS} />);
    const detail = screen.getByText("21 / 25 beds");
    expect(detail.classList).toContain("text-xs");
    expect(detail.className).not.toMatch(/text-\[/);
  });

  it("replaces the empty department list canvas with an informative empty state", () => {
    const { container } = render(
      <DepartmentOccupancyCard occupancy={0} comparisonLabel="from yesterday" departments={[]} />,
    );

    expect(screen.getByText("No occupancy data")).toBeInTheDocument();
    expect(screen.getByText(/Department utilization appears/)).toBeInTheDocument();
    expect(container.querySelector("[data-slot='empty']")).toBeInTheDocument();
    expect(screen.queryByText("Departments")).not.toBeInTheDocument();
  });
});

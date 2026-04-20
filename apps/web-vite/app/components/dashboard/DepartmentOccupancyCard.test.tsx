import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import { DepartmentOccupancyCard } from "./DepartmentOccupancyCard";

describe("DepartmentOccupancyCard", () => {
  it("renders the occupancy summary and department details", () => {
    render(
      <DepartmentOccupancyCard
        occupancy={22}
        comparisonLabel="from yesterday"
        departments={[
          { name: "ICU", occupancy: 84, detail: "21 / 25 beds" },
          { name: "Emergency", occupancy: 68, detail: "34 / 50 beds" },
          { name: "Surgery", occupancy: 72, detail: "18 / 25 beds" },
          { name: "Pediatrics", occupancy: 56, detail: "14 / 25 beds" },
        ]}
      />,
    );

    expect(screen.getByText("Department Occupancy")).toBeInTheDocument();
    expect(screen.getByText("22%")).toBeInTheDocument();
    expect(screen.getByText("from yesterday")).toBeInTheDocument();
    expect(screen.getByText("Departments")).toBeInTheDocument();
    expect(screen.getByText("ICU")).toBeInTheDocument();
    expect(screen.getByText("21 / 25 beds")).toBeInTheDocument();
    expect(screen.getByText("84%")).toBeInTheDocument();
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
});

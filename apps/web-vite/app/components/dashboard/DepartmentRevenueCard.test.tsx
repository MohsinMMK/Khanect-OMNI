import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import { DepartmentRevenueCard, formatRevenue } from "./DepartmentRevenueCard";

const MOCK_DATA = [
  { name: "Surgery", revenue: 14 },
  { name: "ICU", revenue: 9.3 },
  { name: "Emergency", revenue: 6.8 },
  { name: "Pediatrics", revenue: 4 },
];

describe("DepartmentRevenueCard", () => {
  it("renders the title", () => {
    render(<DepartmentRevenueCard data={MOCK_DATA} />);

    expect(screen.getByText("Revenue by Dept.")).toBeInTheDocument();
  });

  it("renders concentric circles for each department", () => {
    const { container } = render(<DepartmentRevenueCard data={MOCK_DATA} />);

    const circles = container.querySelectorAll("[data-circle='revenue']");
    expect(circles).toHaveLength(4);
  });

  it("renders revenue labels", () => {
    render(<DepartmentRevenueCard data={MOCK_DATA} />);

    expect(screen.getByText("$14K")).toBeInTheDocument();
    expect(screen.getByText("$9.3K")).toBeInTheDocument();
    expect(screen.getByText("$6.8K")).toBeInTheDocument();
    expect(screen.getByText("$4K")).toBeInTheDocument();
  });
});

describe("formatRevenue", () => {
  it("formats whole numbers", () => {
    expect(formatRevenue(14)).toBe("$14K");
    expect(formatRevenue(4)).toBe("$4K");
  });

  it("formats decimal numbers", () => {
    expect(formatRevenue(9.3)).toBe("$9.3K");
    expect(formatRevenue(6.8)).toBe("$6.8K");
  });
});

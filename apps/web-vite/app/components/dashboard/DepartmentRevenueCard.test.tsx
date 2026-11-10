import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";

import {
  DepartmentRevenueCard,
  formatRevenue,
  REVENUE_PERIOD_OPTIONS,
} from "./DepartmentRevenueCard";

const MOCK_DATA = [
  { name: "Surgery", revenue: 14 },
  { name: "ICU", revenue: 9.3 },
  { name: "Emergency", revenue: 6.8 },
  { name: "Pediatrics", revenue: 4 },
];

describe("DepartmentRevenueCard", () => {
  it("renders the title and period filter in the inset toolbar", () => {
    const { container } = render(<DepartmentRevenueCard data={MOCK_DATA} />);

    expect(screen.getByText("Revenue by Dept.")).toBeInTheDocument();
    expect(container.querySelector("[data-slot='dashboard-inset-toolbar']")).toBeInTheDocument();
    expect(container.querySelector("[data-slot='card-action']")).toBeNull();
    expect(screen.getByRole("combobox", { name: "Revenue period" })).toBeInTheDocument();
  });

  it("shows initial selected period label (This Month) and every option", async () => {
    const user = userEvent.setup();
    render(<DepartmentRevenueCard data={MOCK_DATA} />);

    const trigger = screen.getByRole("combobox", { name: "Revenue period" });
    expect(trigger).toHaveAttribute("data-size", "sm");
    expect(trigger).toHaveTextContent("This Month");
    expect(trigger).not.toHaveTextContent(/^month$/i);
    expect(trigger.className).not.toMatch(/w-\[8\.5rem\]|w-\[9\.5rem\]/);

    await user.click(trigger);
    const listbox = await screen.findByRole("listbox");
    for (const opt of REVENUE_PERIOD_OPTIONS) {
      expect(within(listbox).getByRole("option", { name: opt.label })).toBeInTheDocument();
    }

    await user.click(within(listbox).getByRole("option", { name: "This Year" }));
    expect(trigger).toHaveTextContent("This Year");
  });

  it("renders concentric circles for each department", () => {
    const { container } = render(<DepartmentRevenueCard data={MOCK_DATA} />);

    const circles = container.querySelectorAll("[data-circle='revenue']");
    expect(circles).toHaveLength(4);
  });

  it("fills the bubbles with the primary token at rising opacity, never color-mix", () => {
    const { container } = render(<DepartmentRevenueCard data={MOCK_DATA} />);
    const circles = Array.from(container.querySelectorAll("[data-circle='revenue']"));
    expect(circles.map((c) => c.getAttribute("fill"))).toEqual(Array(4).fill("var(--primary)"));
    expect(circles.map((c) => c.getAttribute("fill-opacity"))).toEqual(["0.15", "0.3", "0.5", "0.7"]);
    expect(container.innerHTML).not.toContain("color-mix");
  });

  it("renders revenue labels", () => {
    render(<DepartmentRevenueCard data={MOCK_DATA} />);

    expect(screen.getByText("₹14K")).toBeInTheDocument();
    expect(screen.getByText("₹9.3K")).toBeInTheDocument();
    expect(screen.getByText("₹6.8K")).toBeInTheDocument();
    expect(screen.getByText("₹4K")).toBeInTheDocument();
  });

  it("centers a compact empty state when department data is unavailable", () => {
    const { container } = render(<DepartmentRevenueCard data={[]} />);

    expect(screen.getByText("No department revenue data")).toBeInTheDocument();
    expect(container.querySelector("[data-slot='empty']")).toBeInTheDocument();
  });
});

describe("formatRevenue", () => {
  it("formats whole numbers", () => {
    expect(formatRevenue(14)).toBe("₹14K");
    expect(formatRevenue(4)).toBe("₹4K");
  });

  it("formats decimal numbers", () => {
    expect(formatRevenue(9.3)).toBe("₹9.3K");
    expect(formatRevenue(6.8)).toBe("₹6.8K");
  });
});

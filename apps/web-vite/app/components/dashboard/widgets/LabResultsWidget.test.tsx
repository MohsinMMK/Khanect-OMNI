import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import { LabResultsWidget } from "./LabResultsWidget";

describe("LabResultsWidget", () => {
  it("lists lab orders in a coss Table with column headers", () => {
    render(<LabResultsWidget />);
    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("data-slot", "table");
    expect(table.closest('[data-slot="dashboard-list-body"]')).not.toBeNull();

    const headers = within(table).getAllByRole("columnheader").map((th) => th.textContent);
    expect(headers).toEqual(["Order", "Patient", "Status", "Priority"]);
    // Eight orders plus the header row.
    expect(within(table).getAllByRole("row")).toHaveLength(9);
    expect(within(table).getByRole("row", { name: /X-Ray Vikram Rao Critical Urgent/ })).toBeInTheDocument();
  });

  it("marks critical results and STAT priority with the destructive Badge, in the small coss size", () => {
    render(<LabResultsWidget />);
    for (const label of ["Critical", "STAT"]) {
      const badge = screen.getAllByText(label)[0];
      expect(badge).toHaveAttribute("data-slot", "badge");
      expect(badge.classList).toContain("bg-destructive");
      expect(badge.className).not.toMatch(/text-\[\d+px\]/);
    }
  });

  it("offers View all as a coss Button", () => {
    render(<LabResultsWidget />);
    const viewAll = screen.getByRole("button", { name: "View all" });
    expect(viewAll).toHaveAttribute("data-slot", "button");
    expect(viewAll).toHaveAttribute("type", "button");
  });
});

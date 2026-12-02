import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import { MedicationHistoryWidget } from "./MedicationHistoryWidget";

describe("MedicationHistoryWidget", () => {
  it("lists medications in a coss Table with column headers", () => {
    render(<MedicationHistoryWidget />);
    const table = screen.getByRole("table");
    expect(table).toHaveAttribute("data-slot", "table");
    expect(table.closest('[data-slot="dashboard-list-body"]')).not.toBeNull();

    const headers = within(table).getAllByRole("columnheader").map((th) => th.textContent);
    expect(headers).toEqual(["Medication", "Dosage", "Frequency", "Doctor", "Status"]);
    expect(within(table).getAllByRole("row")).toHaveLength(9);
    expect(
      within(table).getByRole("row", { name: /Warfarin 5mg Once daily Dr\. Reddy Discontinued/ }),
    ).toBeInTheDocument();
  });

  it("shows status as a small coss Badge without arbitrary pixel sizes", () => {
    render(<MedicationHistoryWidget />);
    const badge = screen.getAllByText("Discontinued")[0];
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.classList).toContain("bg-secondary");
    expect(badge.className).not.toMatch(/text-\[\d+px\]/);
  });
});

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";

import { InventoryAlertWidget } from "./InventoryAlertWidget";

describe("InventoryAlertWidget", () => {
  it("orders alerts by severity, reorder-required first", () => {
    render(<InventoryAlertWidget />);
    const labels = screen
      .getAllByText(/^(Reorder Required|Expiring Soon|Low Stock)$/)
      .map((el) => el.textContent);
    expect(labels).toEqual([
      "Reorder Required",
      "Reorder Required",
      "Reorder Required",
      "Expiring Soon",
      "Expiring Soon",
      "Low Stock",
      "Low Stock",
      "Low Stock",
    ]);
  });

  it("shows severity as a small coss Badge; only reorder-required stays red", () => {
    render(<InventoryAlertWidget />);
    const reorder = screen.getAllByText("Reorder Required")[0];
    expect(reorder).toHaveAttribute("data-slot", "badge");
    expect(reorder.className).toMatch(/\bbg-destructive\//);
    expect(reorder.className).not.toMatch(/text-\[\d+px\]/);

    for (const label of ["Expiring Soon", "Low Stock"]) {
      const badge = screen.getAllByText(label)[0];
      expect(badge).toHaveAttribute("data-slot", "badge");
      expect(badge.className).not.toMatch(/destructive|success|warning|info/);
    }
  });

  it("offers Reorder as an extra-small coss Button per item", () => {
    render(<InventoryAlertWidget />);
    const buttons = screen.getAllByRole("button", { name: "Reorder" });
    expect(buttons).toHaveLength(8);
    expect(buttons[0]).toHaveAttribute("data-slot", "button");
    expect(buttons[0].className).toMatch(/(^|\s)h-7(\s|$)/); // coss xs, not a hand-set h-6
  });
});

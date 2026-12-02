import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { NextTreatmentTab } from "./NextTreatmentTab";
import type { PatientWithUI } from "../types";

const patient = { id: "p-1", first_name: "Neha", last_name: "Rao" } as unknown as PatientWithUI;

describe("NextTreatmentTab", () => {
  it("summarises the counts in page-kit stat cards", () => {
    render(<NextTreatmentTab patient={patient} />);

    for (const [label, value] of [
      ["Scheduled", "2"],
      ["High Priority", "2"],
      ["Recommended", "2"],
    ]) {
      const card = screen.getByText(label, { selector: "[data-slot=card-description]" }).closest(
        "[data-kind=stat-card]",
      ) as HTMLElement;
      expect(card).not.toBeNull();
      expect(within(card).getByText(value)).toBeInTheDocument();
    }
  });

  it("lists scheduled treatments as FramePanels and keeps high priority red", () => {
    render(<NextTreatmentTab patient={patient} />);

    const scheduled = screen.getByRole("list", { name: "Scheduled Treatments" });
    expect(scheduled).toHaveAttribute("data-slot", "frame");
    const rows = within(scheduled).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveAttribute("data-slot", "frame-panel");
    expect(within(rows[1]).getByText("High Priority").className).toContain("destructive");
    expect(within(rows[0]).getByText("Medium Priority").className).not.toMatch(/success|warning|info|destructive/);
    expect(within(rows[0]).getByRole("button", { name: "Reschedule" })).toBeInTheDocument();
  });

  it("lists recommended and pending treatments as FramePanels", () => {
    render(<NextTreatmentTab patient={patient} />);

    const recommended = screen.getByRole("list", { name: "Recommended & Pending" });
    const rows = within(recommended).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(within(rows[0]).getByRole("button", { name: "Schedule" })).toHaveAttribute("data-slot", "button");
  });
});

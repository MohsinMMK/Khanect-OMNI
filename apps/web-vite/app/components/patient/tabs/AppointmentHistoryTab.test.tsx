import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { AppointmentHistoryTab } from "./AppointmentHistoryTab";
import type { PatientWithUI } from "../types";

const patient = {
  id: "p-1",
  first_name: "Neha",
  last_name: "Rao",
  appointmentHistory: [
    {
      id: "a-1",
      date: "2023-10-15",
      time: "10:00 AM",
      provider: "Dr. Sarah Johnson",
      department: "General Dentistry",
      reason: "Routine checkup",
      status: "completed",
      notes: "Good oral hygiene.",
    },
    {
      id: "a-2",
      date: "2023-08-22",
      time: "2:30 PM",
      provider: "Dr. Michael Chen",
      department: "Orthodontics",
      reason: "Brace adjustment",
      status: "cancelled",
    },
  ],
} as unknown as PatientWithUI;

describe("AppointmentHistoryTab", () => {
  it("lists past appointments as coss FramePanels", () => {
    render(<AppointmentHistoryTab patient={patient} />);

    const list = screen.getByRole("list", { name: "Past Appointments" });
    expect(list).toHaveAttribute("data-slot", "frame");
    const rows = within(list).getAllByRole("listitem");
    expect(rows).toHaveLength(2);
    expect(rows[0]).toHaveAttribute("data-slot", "frame-panel");
    expect(within(rows[0]).getByText("Good oral hygiene.")).toBeInTheDocument();
    expect(within(rows[0]).getByRole("button", { name: "View Details" })).toBeInTheDocument();
  });

  it("keeps cancelled visits red and adds no colour to other statuses", () => {
    render(<AppointmentHistoryTab patient={patient} />);

    expect(screen.getByText("Cancelled").className).toContain("destructive");
    expect(screen.getByText("Completed").className).not.toMatch(/success|warning|info|destructive/);
  });
});

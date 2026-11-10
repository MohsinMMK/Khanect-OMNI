import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { PatientCard } from "./PatientCard";
import type { PatientWithUI } from "./types";

const basePatient = {
  id: "11111111-2222-3333-4444-5555abcdef12",
  first_name: "Asha",
  last_name: "Rao",
  email: "asha@example.com",
  phone: "9876543210",
  gender: "female",
  blood_group: "A+",
  created_at: "2026-01-01T00:00:00Z",
} as PatientWithUI;

describe("PatientCard", () => {
  it("shows name, contact, blood group and footer details", () => {
    render(<PatientCard patient={basePatient} />);

    expect(screen.getByText("Asha Rao")).toBeInTheDocument();
    expect(screen.getByText("AR")).toBeInTheDocument();
    expect(screen.getByText("asha@example.com")).toBeInTheDocument();
    expect(screen.getByText("ID: CDEF12")).toBeInTheDocument();
    expect(screen.getByText("female")).toBeInTheDocument();
  });

  it("shows blood group and status as coss Badges", () => {
    render(<PatientCard patient={basePatient} />);

    expect(screen.getByText("A+").closest('[data-slot="badge"]')).not.toBeNull();
    expect(screen.getByText("Active")).toHaveAttribute("data-slot", "badge");
  });

  it("shows Unknown when the blood group is missing", () => {
    render(<PatientCard patient={{ ...basePatient, blood_group: undefined }} />);

    expect(screen.getByText("Unknown").closest('[data-slot="badge"]')).not.toBeNull();
  });

  it("keeps the critical status red (coss error Badge)", () => {
    render(<PatientCard patient={{ ...basePatient, status: "critical" }} />);

    const badge = screen.getByText("Critical");
    expect(badge).toHaveAttribute("data-slot", "badge");
    expect(badge.className).toContain("text-destructive-foreground");
  });

  it("navigates on click, or views when there is no navigate handler", async () => {
    const user = userEvent.setup();
    const onNavigate = vi.fn();
    const onView = vi.fn();
    const { rerender } = render(<PatientCard patient={basePatient} onNavigate={onNavigate} onView={onView} />);

    await user.click(screen.getByText("Asha Rao"));
    expect(onNavigate).toHaveBeenCalledWith(basePatient.id);
    expect(onView).not.toHaveBeenCalled();

    rerender(<PatientCard patient={basePatient} onView={onView} />);
    await user.click(screen.getByText("Asha Rao"));
    expect(onView).toHaveBeenCalledWith(basePatient);
  });

  it("deletes from the actions menu with a destructive coss MenuItem", async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();
    const onView = vi.fn();
    render(<PatientCard patient={basePatient} onDelete={onDelete} onView={onView} />);

    await user.click(screen.getByRole("button", { name: "Asha Rao actions" }));
    const del = await screen.findByRole("menuitem", { name: "Delete" });
    expect(del).toHaveAttribute("data-variant", "destructive");
    await user.click(del);

    expect(onDelete).toHaveBeenCalledWith(basePatient);
    expect(onView).not.toHaveBeenCalled();
  });
});

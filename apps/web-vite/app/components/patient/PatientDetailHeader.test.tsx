import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type * as React from "react";
import { describe, expect, it, vi } from "vite-plus/test";
import { PatientDetailHeader } from "./PatientDetailHeader";
import type { PatientWithUI } from "./types";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ to, children, ...rest }: { to: string; children?: React.ReactNode } & Record<string, unknown>) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

const patient = {
  id: "p-1",
  first_name: "Asha",
  last_name: "Rao",
  condition_note: "Post-op recovery",
  created_at: "2026-01-01T00:00:00Z",
} as PatientWithUI;

describe("PatientDetailHeader", () => {
  it("sits in a coss Card with a coss Breadcrumb back to the patient list", () => {
    render(<PatientDetailHeader patient={patient} />);

    const heading = screen.getByRole("heading", { name: "Asha Rao" });
    expect(heading.closest('[data-slot="card"]')).not.toBeNull();
    const nav = screen.getByRole("navigation", { name: "breadcrumb" });
    expect(within(nav).getByRole("link", { name: "Patient list" })).toHaveAttribute("href", "/patients");
    expect(within(nav).getByText("Patient detail")).toHaveAttribute("aria-current", "page");
  });

  it("shows the condition note as a coss Badge", () => {
    render(<PatientDetailHeader patient={patient} />);

    expect(screen.getByText("Post-op recovery")).toHaveAttribute("data-slot", "badge");
  });

  it("edits and saves the condition note with named icon buttons", async () => {
    const user = userEvent.setup();
    const onUpdateCondition = vi.fn();
    render(<PatientDetailHeader patient={patient} onUpdateCondition={onUpdateCondition} />);

    await user.click(screen.getByRole("button", { name: "Edit condition note" }));
    const input = screen.getByPlaceholderText("Add condition note...");
    await user.clear(input);
    await user.type(input, "  Stable  ");
    await user.click(screen.getByRole("button", { name: "Save condition note" }));

    expect(onUpdateCondition).toHaveBeenCalledWith("Stable");
  });

  it("cancels an edit and restores the saved note", async () => {
    const user = userEvent.setup();
    const onUpdateCondition = vi.fn();
    render(<PatientDetailHeader patient={patient} onUpdateCondition={onUpdateCondition} />);

    await user.click(screen.getByRole("button", { name: "Edit condition note" }));
    await user.type(screen.getByPlaceholderText("Add condition note..."), "x");
    await user.click(screen.getByRole("button", { name: "Cancel editing" }));

    expect(onUpdateCondition).not.toHaveBeenCalled();
    expect(screen.getByText("Post-op recovery")).toBeInTheDocument();
  });

  it("creates an appointment", async () => {
    const user = userEvent.setup();
    const onCreateAppointment = vi.fn();
    render(<PatientDetailHeader patient={patient} onCreateAppointment={onCreateAppointment} />);

    await user.click(screen.getByRole("button", { name: "Create Appointment" }));

    expect(onCreateAppointment).toHaveBeenCalledTimes(1);
  });
});

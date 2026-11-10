import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { PatientDiagnosis } from "@khanect/data-layer";
import { workspaceRecord } from "./PatientWorkspace.fixtures";
import { PatientIdentityRail } from "./PatientIdentityRail";

const dx = (id: string, label: string, status = "active"): PatientDiagnosis =>
  ({ id, label, status, recordedAt: "2026-01-01T00:00:00Z", code: null, system: null, notes: null }) as PatientDiagnosis;

const diagnoses = [dx("d1", "Hypertension"), dx("d2", "Diabetes"), dx("d3", "Asthma"), dx("d4", "CKD"), dx("d5", "Old", "resolved")];

describe("PatientIdentityRail", () => {
  it("shows the patient's identity and contact details", () => {
    render(<PatientIdentityRail patient={workspaceRecord.patient} diagnoses={[]} onEditPatient={vi.fn()} />);

    expect(screen.getByText("Arjun Reddy")).toBeInTheDocument();
    expect(screen.getByText("AR")).toBeInTheDocument();
    expect(screen.getByText("+919876543210")).toBeInTheDocument();
    expect(screen.getByText("arjun@example.test")).toBeInTheDocument();
    expect(screen.getByText("12345678901234")).toBeInTheDocument();
  });

  it("keeps the allergies in their destructive colour", () => {
    render(<PatientIdentityRail patient={workspaceRecord.patient} diagnoses={[]} onEditPatient={vi.fn()} />);

    expect(screen.getByText("Allergies")).toBeInTheDocument();
    expect(screen.getByText("Penicillin")).toHaveClass("text-destructive");
  });

  it("lists up to three active problems as coss Badges, then a count", () => {
    render(<PatientIdentityRail patient={workspaceRecord.patient} diagnoses={diagnoses} onEditPatient={vi.fn()} />);

    expect(screen.getByText("Active Problems")).toBeInTheDocument();
    expect(screen.getByText("Hypertension")).toHaveAttribute("data-slot", "badge");
    expect(screen.getByText("Asthma")).toHaveAttribute("data-slot", "badge");
    expect(screen.queryByText("CKD")).not.toBeInTheDocument();
    expect(screen.queryByText("Old")).not.toBeInTheDocument();
    expect(screen.getByText("+1 more")).toHaveAttribute("data-slot", "badge");
  });

  it("edits demographics from the full rail", async () => {
    const user = userEvent.setup();
    const onEditPatient = vi.fn();
    render(<PatientIdentityRail patient={workspaceRecord.patient} diagnoses={[]} onEditPatient={onEditPatient} />);

    await user.click(screen.getByRole("button", { name: "Edit demographics" }));

    expect(onEditPatient).toHaveBeenCalledTimes(1);
  });

  it("edits demographics from the compact rail's named icon button", async () => {
    const user = userEvent.setup();
    const onEditPatient = vi.fn();
    render(
      <PatientIdentityRail patient={workspaceRecord.patient} diagnoses={[]} onEditPatient={onEditPatient} compact />,
    );

    await user.click(screen.getByRole("button", { name: "Edit demographics" }));

    expect(onEditPatient).toHaveBeenCalledTimes(1);
  });
});

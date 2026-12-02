import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";

const mutate = vi.fn();

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return { ...actual, useUpdateDiagnosisMutation: () => ({ mutate, isPending: false }) };
});

import { ClinicalTab } from "./ClinicalTab";
import {
  workspaceMedications,
  workspaceRecord,
  workspaceRuntime,
} from "../workspace/PatientWorkspace.fixtures";

function renderClinicalTab(record = workspaceRecord) {
  const onAddDiagnosis = vi.fn();
  const onPrescribe = vi.fn();
  render(
    <ClinicalTab
      record={record}
      medications={workspaceMedications}
      runtime={workspaceRuntime}
      onAddDiagnosis={onAddDiagnosis}
      onPrescribe={onPrescribe}
    />,
  );
  return { onAddDiagnosis, onPrescribe };
}

describe("ClinicalTab", () => {
  it("lists active problems as coss FramePanels with the card action in CardAction", async () => {
    const user = userEvent.setup();
    const { onAddDiagnosis } = renderClinicalTab();

    const problems = screen.getByRole("list", { name: "Active problems" });
    expect(problems).toHaveAttribute("data-slot", "frame");
    const [row] = within(problems).getAllByRole("listitem");
    expect(row).toHaveAttribute("data-slot", "frame-panel");
    expect(within(row).getByText("Hypertension")).toBeInTheDocument();
    // Active problems keep their red status badge.
    expect(within(row).getByText("active").className).toContain("bg-destructive");

    const add = screen.getByRole("button", { name: "Add" });
    expect(add.closest("[data-slot=card-action]")).not.toBeNull();
    await user.click(add);
    expect(onAddDiagnosis).toHaveBeenCalledTimes(1);

    await user.click(within(row).getByRole("button", { name: "Resolve" }));
    expect(mutate).toHaveBeenCalledWith(
      { id: "77777777-7777-4777-8777-777777777777", patientId: workspaceRecord.patient.id, status: "resolved" },
      expect.anything(),
    );
  });

  it("lists active medications as FramePanels with the prescribe action", async () => {
    const user = userEvent.setup();
    const { onPrescribe } = renderClinicalTab();

    const meds = screen.getByRole("list", { name: "Medications" });
    expect(within(meds).getByRole("listitem")).toHaveAttribute("data-slot", "frame-panel");
    expect(within(meds).getByText("Metformin 500mg")).toBeInTheDocument();
    expect(within(meds).getByText("Twice daily · Oral · Ongoing")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Prescribe" }));
    expect(onPrescribe).toHaveBeenCalledTimes(1);
  });

  it("shows allergies in a red coss Alert", () => {
    renderClinicalTab();

    const alert = screen.getByRole("alert");
    expect(alert).toHaveAttribute("data-slot", "alert");
    expect(alert.className).toContain("destructive");
    expect(within(alert).getByText("Penicillin")).toBeInTheDocument();
  });

  it("stacks its sections with flex gap, not space utilities", () => {
    const { container } = render(
      <ClinicalTab
        record={workspaceRecord}
        medications={[]}
        runtime={workspaceRuntime}
        onAddDiagnosis={vi.fn()}
        onPrescribe={vi.fn()}
      />,
    );
    expect(container.firstElementChild?.className).toMatch(/\bflex\b.*\bflex-col\b/);
    expect(screen.getByText("No active medications").closest("[data-slot=empty]")).not.toBeNull();
  });
});

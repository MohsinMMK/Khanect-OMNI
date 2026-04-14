import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { DataLayerRuntime } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";

const { mockMutate, mockIsPending } = vi.hoisted(() => ({
  mockMutate: vi.fn(),
  mockIsPending: { value: false },
}));

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    usePrescribeMedicationMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
  };
});

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { PrescribeMedicationDialog } from "./PrescribeMedicationDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

describe("PrescribeMedicationDialog", () => {
  it("renders all form fields when open", () => {
    renderWithProviders(
      <PrescribeMedicationDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByRole("textbox", { name: /Medication name/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Dosage/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Frequency/i })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Route/i })).toBeInTheDocument();
    expect(screen.getByRole("spinbutton", { name: /Duration/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Instructions/i })).toBeInTheDocument();
  });

  it("does not render content when open=false", () => {
    renderWithProviders(
      <PrescribeMedicationDialog
        open={false}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.queryByRole("textbox", { name: /Medication name/i })).not.toBeInTheDocument();
  });

  it("calls mutate with correct input on submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <PrescribeMedicationDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: /Medication name/i }), "Metformin");
    await user.type(screen.getByRole("textbox", { name: /Dosage/i }), "500mg");
    await user.type(screen.getByRole("spinbutton", { name: /Duration/i }), "30");

    await user.click(screen.getByRole("button", { name: /Prescribe/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId: PATIENT_ID,
        name: "Metformin",
        dosage: "500mg",
        route: "Oral",
        durationDays: 30,
      }),
      expect.any(Object),
    );
  });

  it("shows pending state on submit button when isPending", () => {
    mockIsPending.value = true;
    renderWithProviders(
      <PrescribeMedicationDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByRole("button", { name: /Prescribing…/i })).toBeInTheDocument();
    mockIsPending.value = false;
  });
});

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
    useAddDiagnosisMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
  };
});

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { AddDiagnosisDialog } from "./AddDiagnosisDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

describe("AddDiagnosisDialog", () => {
  it("renders all form fields when open", () => {
    renderWithProviders(
      <AddDiagnosisDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByRole("textbox", { name: /Diagnosis/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Code/i })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /System/i })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Status/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Notes/i })).toBeInTheDocument();
  });

  it("does not render content when open=false", () => {
    renderWithProviders(
      <AddDiagnosisDialog
        open={false}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.queryByRole("textbox", { name: /Diagnosis/i })).not.toBeInTheDocument();
  });

  it("calls mutate with correct input on submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AddDiagnosisDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: /Diagnosis/i }), "Essential hypertension");
    await user.type(screen.getByRole("textbox", { name: /Code/i }), "I10");

    await user.click(screen.getByRole("button", { name: /Add diagnosis/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId: PATIENT_ID,
        label: "Essential hypertension",
        code: "I10",
        system: "ICD-10",
        status: "active",
      }),
      expect.any(Object),
    );
  });

  it("shows pending state on submit button when isPending", () => {
    mockIsPending.value = true;
    renderWithProviders(
      <AddDiagnosisDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByRole("button", { name: /Adding…/i })).toBeInTheDocument();
    mockIsPending.value = false;
  });
});

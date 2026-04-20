import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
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
    useAddClinicalNoteMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
  };
});

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { NewClinicalNoteDialog } from "./NewClinicalNoteDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

describe("NewClinicalNoteDialog", () => {
  it("renders all form fields when open", () => {
    renderWithProviders(
      <NewClinicalNoteDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/Type/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Body/i)).toBeInTheDocument();
  });

  it("does not render content when open=false", () => {
    renderWithProviders(
      <NewClinicalNoteDialog
        open={false}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.queryByLabelText(/Title/i)).not.toBeInTheDocument();
  });

  it("calls mutate with correct input on submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <NewClinicalNoteDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByLabelText(/Title/i), "Follow-up");
    await user.type(screen.getByLabelText(/Body/i), "Patient is stable");

    await user.click(screen.getByRole("button", { name: /Save note/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId: PATIENT_ID,
        noteType: "progress",
        title: "Follow-up",
        body: "Patient is stable",
      }),
      expect.any(Object),
    );
  });

  it("shows pending state on submit button when isPending", () => {
    mockIsPending.value = true;
    renderWithProviders(
      <NewClinicalNoteDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByRole("button", { name: /Saving…/i })).toBeInTheDocument();
    mockIsPending.value = false;
  });
});

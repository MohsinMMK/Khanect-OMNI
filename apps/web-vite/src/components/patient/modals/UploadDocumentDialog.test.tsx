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
    useUploadPatientDocumentMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
  };
});

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { UploadDocumentDialog } from "./UploadDocumentDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

describe("UploadDocumentDialog", () => {
  it("renders all form fields when open", () => {
    renderWithProviders(
      <UploadDocumentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByRole("textbox", { name: /Document name/i })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Type/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Notes/i })).toBeInTheDocument();
  });

  it("does not render content when open=false", () => {
    renderWithProviders(
      <UploadDocumentDialog
        open={false}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.queryByRole("textbox", { name: /Document name/i })).not.toBeInTheDocument();
  });

  it("calls mutate with correct input on submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <UploadDocumentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: /Document name/i }), "Blood test report");
    await user.type(screen.getByRole("textbox", { name: /Notes/i }), "Fasting required");

    await user.click(screen.getByRole("button", { name: /Upload document/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId: PATIENT_ID,
        name: "Blood test report",
        type: "lab_report",
        notes: "Fasting required",
      }),
      expect.any(Object),
    );
  });

  it("shows pending state on submit button when isPending", () => {
    mockIsPending.value = true;
    renderWithProviders(
      <UploadDocumentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByRole("button", { name: /Uploading\.\.\./i })).toBeInTheDocument();
    mockIsPending.value = false;
  });
});

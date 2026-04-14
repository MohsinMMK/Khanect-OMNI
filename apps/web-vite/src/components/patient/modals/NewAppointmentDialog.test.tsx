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
    useCreateAppointmentMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
  };
});

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { NewAppointmentDialog } from "./NewAppointmentDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

describe("NewAppointmentDialog", () => {
  it("renders all form fields when open", () => {
    renderWithProviders(
      <NewAppointmentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/Date & time/i)).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Reason/i })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Status/i })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: /Notes/i })).toBeInTheDocument();
  });

  it("does not render content when open=false", () => {
    renderWithProviders(
      <NewAppointmentDialog
        open={false}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.queryByLabelText(/Date & time/i)).not.toBeInTheDocument();
  });

  it("calls mutate with correct input on submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <NewAppointmentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    const datetimeInput = screen.getByLabelText(/Date & time/i);
    await user.type(datetimeInput, "2025-06-15T10:30");
    await user.type(screen.getByRole("textbox", { name: /Reason/i }), "Follow-up");

    await user.click(screen.getByRole("button", { name: /Create appointment/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        patientId: PATIENT_ID,
        scheduledAt: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/),
        reason: "Follow-up",
        status: "scheduled",
      }),
      expect.any(Object),
    );
  });

  it("shows pending state on submit button when isPending", () => {
    mockIsPending.value = true;
    renderWithProviders(
      <NewAppointmentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByRole("button", { name: /Saving\.\.\./i })).toBeInTheDocument();
    mockIsPending.value = false;
  });
});

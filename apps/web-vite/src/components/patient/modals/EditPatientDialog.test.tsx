import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { DataLayerRuntime, PatientDetail } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";

const { mockMutate, mockIsPending } = vi.hoisted(() => ({
  mockMutate: vi.fn(),
  mockIsPending: { value: false },
}));

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    useUpdatePatientMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
  };
});

vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }));

import { EditPatientDialog } from "./EditPatientDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

const PATIENT = {
  id: PATIENT_ID,
  first_name: "John",
  last_name: "Doe",
  date_of_birth: "1990-01-01",
  gender: "male",
  phone: "1234567890",
  email: "john@example.com",
  abha_id: undefined,
  created_at: "2024-01-01T00:00:00Z",
  address: null,
  emergency_contact: null,
  emergency_contact_name: null,
  emergency_contact_phone: null,
  blood_group: null,
  allergies: null,
  medical_history: null,
  updated_at: undefined,
  appointments: [],
  tasks: [],
  currentBed: null,
} as unknown as PatientDetail;

describe("EditPatientDialog", () => {
  it("renders all form fields when open", () => {
    renderWithProviders(
      <EditPatientDialog
        open={true}
        onOpenChange={vi.fn()}
        patient={PATIENT}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/First name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Last name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Date of birth/i)).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: /Gender/i })).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email/i)).toBeInTheDocument();
  });

  it("does not render content when open=false", () => {
    renderWithProviders(
      <EditPatientDialog
        open={false}
        onOpenChange={vi.fn()}
        patient={PATIENT}
        runtime={mockRuntime}
      />,
    );

    expect(screen.queryByLabelText(/First name/i)).not.toBeInTheDocument();
  });

  it("calls mutate with correct input on submit", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <EditPatientDialog
        open={true}
        onOpenChange={vi.fn()}
        patient={PATIENT}
        runtime={mockRuntime}
      />,
    );

    await user.clear(screen.getByLabelText(/First name/i));
    await user.type(screen.getByLabelText(/First name/i), "Jane");

    await user.click(screen.getByRole("button", { name: /Save changes/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({
        id: PATIENT_ID,
        first_name: "Jane",
      }),
      expect.any(Object),
    );
  });

  it("shows pending state on submit button when isPending", () => {
    mockIsPending.value = true;
    renderWithProviders(
      <EditPatientDialog
        open={true}
        onOpenChange={vi.fn()}
        patient={PATIENT}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByRole("button", { name: /Saving…/i })).toBeInTheDocument();
    mockIsPending.value = false;
  });
});

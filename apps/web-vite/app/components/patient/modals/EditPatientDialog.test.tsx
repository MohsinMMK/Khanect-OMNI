import { act, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";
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
  beforeEach(() => {
    mockMutate.mockClear();
    vi.restoreAllMocks();
  });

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
    expect(screen.getByLabelText(/Gender/i)).toBeInTheDocument();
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

    fireEvent.change(screen.getByLabelText(/First name/i), { target: { value: "Jane" } });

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

  it("shows the selected label in the Gender trigger", () => {
    renderWithProviders(
      <EditPatientDialog
        open={true}
        onOpenChange={vi.fn()}
        patient={PATIENT}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/Gender/i)).toHaveTextContent("male");
  });

  it("submits the value chosen from the Gender select", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <EditPatientDialog
        open={true}
        onOpenChange={vi.fn()}
        patient={PATIENT}
        runtime={mockRuntime}
      />,
    );

    await user.click(screen.getByLabelText(/Gender/i));
    await user.click(await screen.findByRole("option", { name: "female" }));

    expect(screen.getByLabelText(/Gender/i)).toHaveTextContent("female");

    await user.click(screen.getByRole("button", { name: /Save changes/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({ gender: "female" }),
      expect.any(Object),
    );
  });

  it("toasts success and closes when the mutation succeeds", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    const onOpenChange = vi.fn();
    renderWithProviders(
      <EditPatientDialog
        open={true}
        onOpenChange={onOpenChange}
        patient={PATIENT}
        runtime={mockRuntime}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Save changes/i }));

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onSuccess());

    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Patient updated" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("toasts an error when the mutation fails", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    renderWithProviders(
      <EditPatientDialog
        open={true}
        onOpenChange={vi.fn()}
        patient={PATIENT}
        runtime={mockRuntime}
      />,
    );

    await user.click(screen.getByRole("button", { name: /Save changes/i }));

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onError());

    expect(addToast).toHaveBeenCalledWith({ type: "error", title: "Failed to update patient" });
  });
});

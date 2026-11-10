import { act, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";
import type { DataLayerRuntime } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";
import { expectComposedDialogLayout, expectSameForm } from "./dialog-panel-layout.test-helpers";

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

import { NewAppointmentDialog } from "./NewAppointmentDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

describe("NewAppointmentDialog", () => {
  beforeEach(() => {
    mockMutate.mockClear();
    vi.restoreAllMocks();
  });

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
    expect(screen.getByLabelText(/Reason/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Notes/i)).toBeInTheDocument();
  });

  it("composes header, DialogPanel body and DialogFooter inside one form", () => {
    renderWithProviders(
      <NewAppointmentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    const inputs = [/Date & time/i, /Reason/i, /Notes/i].map((l) => screen.getByLabelText(l));
    const submit = screen.getByRole("button", { name: /Create appointment/i });
    expectComposedDialogLayout({
      fields: [...inputs, screen.getByLabelText(/Status/i)],
      actions: [submit, screen.getByRole("button", { name: "Cancel" })],
    });
    expectSameForm(submit, inputs);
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
    fireEvent.change(datetimeInput, { target: { value: "2025-06-15T10:30" } });
    await user.type(screen.getByLabelText(/Reason/i), "Follow-up");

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

  it("shows the selected label in the Status trigger", () => {
    renderWithProviders(
      <NewAppointmentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/Status/i)).toHaveTextContent("Scheduled");
  });

  it("submits the value chosen from the Status select", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <NewAppointmentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Date & time/i), {
      target: { value: "2025-06-15T10:30" },
    });
    await user.click(screen.getByLabelText(/Status/i));
    await user.click(await screen.findByRole("option", { name: "Confirmed" }));

    expect(screen.getByLabelText(/Status/i)).toHaveTextContent("Confirmed");

    await user.click(screen.getByRole("button", { name: /Create appointment/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({ status: "confirmed" }),
      expect.any(Object),
    );
  });

  it("toasts success and closes when the mutation succeeds", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    const onOpenChange = vi.fn();
    renderWithProviders(
      <NewAppointmentDialog
        open={true}
        onOpenChange={onOpenChange}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Date & time/i), {
      target: { value: "2025-06-15T10:30" },
    });
    await user.click(screen.getByRole("button", { name: /Create appointment/i }));

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onSuccess());

    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Appointment created" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("toasts an error when the mutation fails", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    renderWithProviders(
      <NewAppointmentDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    fireEvent.change(screen.getByLabelText(/Date & time/i), {
      target: { value: "2025-06-15T10:30" },
    });
    await user.click(screen.getByRole("button", { name: /Create appointment/i }));

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onError());

    expect(addToast).toHaveBeenCalledWith({ type: "error", title: "Failed to create appointment" });
  });
});

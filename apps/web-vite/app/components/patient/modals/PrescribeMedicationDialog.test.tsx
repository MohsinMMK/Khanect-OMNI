import { act, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";
import type { DataLayerRuntime } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";
import { expectComposedDialogLayout, expectSameForm } from "./dialog-panel-layout.test-helpers";

const { mockMutate, mockQueueMutate, mockIsPending } = vi.hoisted(() => ({
  mockMutate: vi.fn(),
  mockQueueMutate: vi.fn(),
  mockIsPending: { value: false },
}));

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    usePrescribeMedicationMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
    useCreateQueueItemMutation: () => ({ mutate: mockQueueMutate, isPending: false }),
  };
});

import { PrescribeMedicationDialog } from "./PrescribeMedicationDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

describe("PrescribeMedicationDialog", () => {
  beforeEach(() => {
    mockMutate.mockClear();
    mockQueueMutate.mockClear();
    vi.restoreAllMocks();
  });

  it("renders all form fields when open", () => {
    renderWithProviders(
      <PrescribeMedicationDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/Medication name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Dosage/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Frequency/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Route/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Duration/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Instructions/i)).toBeInTheDocument();
  });

  it("composes header, DialogPanel body and DialogFooter inside one form", () => {
    renderWithProviders(
      <PrescribeMedicationDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    const inputs = [/Medication name/i, /Dosage/i, /Frequency/i, /Duration/i, /Instructions/i].map(
      (l) => screen.getByLabelText(l),
    );
    const submit = screen.getByRole("button", { name: /^Prescribe$/i });
    expectComposedDialogLayout({
      fields: [...inputs, screen.getByLabelText(/Route/i)],
      actions: [submit, screen.getByRole("button", { name: "Cancel" })],
    });
    expectSameForm(submit, inputs);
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

    expect(screen.queryByLabelText(/Medication name/i)).not.toBeInTheDocument();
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

    fireEvent.change(screen.getByLabelText(/Medication name/i), { target: { value: "Metformin" } });
    fireEvent.change(screen.getByLabelText(/Dosage/i), { target: { value: "500mg" } });
    fireEvent.change(screen.getByLabelText(/Duration/i), { target: { value: "30" } });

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

  it("shows the selected label in the Route trigger", () => {
    renderWithProviders(
      <PrescribeMedicationDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/Route/i)).toHaveTextContent("Oral");
  });

  it("submits the value chosen from the Route select", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <PrescribeMedicationDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByLabelText(/Medication name/i), "Amlodipine");
    await user.click(screen.getByLabelText(/Route/i));
    await user.click(await screen.findByRole("option", { name: "IV" }));

    expect(screen.getByLabelText(/Route/i)).toHaveTextContent("IV");

    await user.click(screen.getByRole("button", { name: /^Prescribe/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({ route: "IV" }),
      expect.any(Object),
    );
  });

  it("toasts success and closes when the mutation succeeds", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    const onOpenChange = vi.fn();
    renderWithProviders(
      <PrescribeMedicationDialog
        open={true}
        onOpenChange={onOpenChange}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByLabelText(/Medication name/i), "Amlodipine");
    await user.click(screen.getByRole("button", { name: /^Prescribe/i }));

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onSuccess());

    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Medication prescribed" });
    expect(addToast).toHaveBeenCalledWith({
      type: "info",
      title: "Prescription added to pharmacy queue.",
    });
    expect(mockQueueMutate).toHaveBeenCalledWith(
      expect.objectContaining({ type: "prescription", itemName: "Amlodipine" }),
    );
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("toasts an error when the mutation fails", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    renderWithProviders(
      <PrescribeMedicationDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByLabelText(/Medication name/i), "Amlodipine");
    await user.click(screen.getByRole("button", { name: /^Prescribe/i }));

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onError());

    expect(addToast).toHaveBeenCalledWith({
      type: "error",
      title: "Failed to prescribe medication",
    });
  });
});

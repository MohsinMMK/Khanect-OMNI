import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { toastManager } from "@khanect/ui";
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

import { AddDiagnosisDialog } from "./AddDiagnosisDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

describe("AddDiagnosisDialog", () => {
  beforeEach(() => {
    mockMutate.mockClear();
    vi.restoreAllMocks();
  });

  it("renders all form fields when open", () => {
    renderWithProviders(
      <AddDiagnosisDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/^Diagnosis/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/System/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Status/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Notes/i)).toBeInTheDocument();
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

    expect(screen.queryByLabelText(/Diagnosis/i)).not.toBeInTheDocument();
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

    await user.type(screen.getByLabelText(/^Diagnosis/i), "Essential hypertension");
    await user.type(screen.getByLabelText(/Code/i), "I10");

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

  it("shows the selected labels in the System and Status triggers", () => {
    renderWithProviders(
      <AddDiagnosisDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/System/i)).toHaveTextContent("ICD-10");
    expect(screen.getByLabelText(/Status/i)).toHaveTextContent("active");
  });

  it("submits the system and status chosen from the selects", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <AddDiagnosisDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByLabelText(/^Diagnosis/i), "Asthma");
    await user.click(screen.getByLabelText(/System/i));
    await user.click(await screen.findByRole("option", { name: "SNOMED" }));
    await user.click(screen.getByLabelText(/Status/i));
    await user.click(await screen.findByRole("option", { name: "resolved" }));

    expect(screen.getByLabelText(/System/i)).toHaveTextContent("SNOMED");
    expect(screen.getByLabelText(/Status/i)).toHaveTextContent("resolved");

    await user.click(screen.getByRole("button", { name: /Add diagnosis/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({ label: "Asthma", system: "SNOMED", status: "resolved" }),
      expect.any(Object),
    );
  });

  it("toasts success and closes when the mutation succeeds", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    const onOpenChange = vi.fn();
    renderWithProviders(
      <AddDiagnosisDialog
        open={true}
        onOpenChange={onOpenChange}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByLabelText(/^Diagnosis/i), "Asthma");
    await user.click(screen.getByRole("button", { name: /Add diagnosis/i }));

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onSuccess());

    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Diagnosis added" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("toasts an error when the mutation fails", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    renderWithProviders(
      <AddDiagnosisDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByLabelText(/^Diagnosis/i), "Asthma");
    await user.click(screen.getByRole("button", { name: /Add diagnosis/i }));

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onError());

    expect(addToast).toHaveBeenCalledWith({ type: "error", title: "Failed to add diagnosis" });
  });
});

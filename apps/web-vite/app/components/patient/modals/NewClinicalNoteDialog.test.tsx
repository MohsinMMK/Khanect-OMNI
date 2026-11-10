import { act, screen } from "@testing-library/react";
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
    useAddClinicalNoteMutation: () => ({ mutate: mockMutate, isPending: mockIsPending.value }),
  };
});

import { NewClinicalNoteDialog } from "./NewClinicalNoteDialog";

const PATIENT_ID = "33333333-3333-4333-8333-333333333333";
const mockRuntime = {} as DataLayerRuntime;

describe("NewClinicalNoteDialog", () => {
  beforeEach(() => {
    mockMutate.mockClear();
    vi.restoreAllMocks();
  });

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

  it("composes header, DialogPanel body and DialogFooter inside one form", () => {
    renderWithProviders(
      <NewClinicalNoteDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    const inputs = [/Title/i, /Body/i].map((l) => screen.getByLabelText(l));
    const submit = screen.getByRole("button", { name: /Save note/i });
    expectComposedDialogLayout({
      fields: [...inputs, screen.getByLabelText(/Type/i)],
      actions: [submit, screen.getByRole("button", { name: "Cancel" })],
    });
    expectSameForm(submit, inputs);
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

  it("shows the selected label in the Type trigger", () => {
    renderWithProviders(
      <NewClinicalNoteDialog
        open={true}
        onOpenChange={vi.fn()}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    expect(screen.getByLabelText(/Type/i)).toHaveTextContent("Progress");
  });

  it("submits the value chosen from the Type select", async () => {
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
    await user.click(screen.getByLabelText(/Type/i));
    await user.click(await screen.findByRole("option", { name: "Consult" }));

    expect(screen.getByLabelText(/Type/i)).toHaveTextContent("Consult");

    await user.click(screen.getByRole("button", { name: /Save note/i }));

    expect(mockMutate).toHaveBeenCalledWith(
      expect.objectContaining({ noteType: "consult" }),
      expect.any(Object),
    );
  });

  it("toasts success and closes when the mutation succeeds", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    const onOpenChange = vi.fn();
    renderWithProviders(
      <NewClinicalNoteDialog
        open={true}
        onOpenChange={onOpenChange}
        patientId={PATIENT_ID}
        runtime={mockRuntime}
      />,
    );

    await user.type(screen.getByLabelText(/Title/i), "Follow-up");
    await user.type(screen.getByLabelText(/Body/i), "Patient is stable");
    await user.click(screen.getByRole("button", { name: /Save note/i }));

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onSuccess());

    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Note saved" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("toasts an error when the mutation fails", async () => {
    const user = userEvent.setup();
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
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

    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onError());

    expect(addToast).toHaveBeenCalledWith({ type: "error", title: "Failed to save note" });
  });
});

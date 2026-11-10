import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { act, render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toastManager } from "@khanect/ui";
import { UploadDocumentDialog } from "./UploadDocumentDialog";
import { expectComposedDialogLayout, expectSameForm } from "./dialog-panel-layout.test-helpers";

const mockMutate = vi.fn();

vi.mock("@khanect/data-layer", () => ({
  useUploadPatientDocumentMutation: () => ({
    mutate: mockMutate,
    isPending: false,
  }),
}));

describe("UploadDocumentDialog", () => {
  beforeEach(() => {
    mockMutate.mockClear();
    vi.restoreAllMocks();
  });

  function renderOpen(onOpenChange: (open: boolean) => void = () => {}) {
    return render(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <UploadDocumentDialog
        open={true}
        onOpenChange={onOpenChange}
        patientId="p1"
        runtime={{} as any}
      />,
    );
  }

  it("renders file input when open", () => {
    render(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <UploadDocumentDialog
        open={true}
        onOpenChange={() => {}}
        patientId="p1"
        runtime={{} as any}
      />,
    );
    expect(screen.getByLabelText(/file/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/document name/i)).toBeInTheDocument();
  });

  it("composes header, DialogPanel body and DialogFooter inside one form", () => {
    renderOpen();

    const inputs = [/document name/i, /file/i, /Notes/i].map((l) => screen.getByLabelText(l));
    const submit = screen.getByRole("button", { name: /Upload document/i });
    expectComposedDialogLayout({
      fields: [...inputs, screen.getByLabelText(/^Type/i)],
      actions: [submit, screen.getByRole("button", { name: "Cancel" })],
    });
    expectSameForm(submit, inputs);
  });

  it("shows error for oversized file", () => {
    render(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <UploadDocumentDialog
        open={true}
        onOpenChange={() => {}}
        patientId="p1"
        runtime={{} as any}
      />,
    );
    const fileInput = screen.getByLabelText(/file/i) as HTMLInputElement;
    const oversizedFile = new File([new ArrayBuffer(11 * 1024 * 1024)], "big.pdf", {
      type: "application/pdf",
    });
    fireEvent.change(fileInput, { target: { files: [oversizedFile] } });
    expect(screen.getByText(/10MB or smaller/i)).toBeInTheDocument();
  });

  it("calls mutate with fileBase64 when a valid file is selected", async () => {
    class MockFileReader {
      result = "data:application/pdf;base64,dGVzdA==";
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      readAsDataURL() {
        this.onload?.();
      }
    }
    vi.stubGlobal("FileReader", MockFileReader);

    render(
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      <UploadDocumentDialog
        open={true}
        onOpenChange={() => {}}
        patientId="p1"
        runtime={{} as any}
      />,
    );

    const fileInput = screen.getByLabelText(/file/i) as HTMLInputElement;
    const validFile = new File(["test"], "report.pdf", { type: "application/pdf" });
    fireEvent.change(fileInput, { target: { files: [validFile] } });

    expect(screen.queryByText(/10MB or smaller/i)).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/document name/i), { target: { value: "Blood test" } });
    fireEvent.click(screen.getByRole("button", { name: /upload document/i }));

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith(
        expect.objectContaining({
          patientId: "p1",
          name: "Blood test",
          fileBase64: "dGVzdA==",
          contentType: "application/pdf",
          sizeBytes: 4,
        }),
        expect.any(Object),
      );
    });

    vi.unstubAllGlobals();
  });

  it("shows the selected document type label in the Type trigger", () => {
    renderOpen();
    expect(screen.getByLabelText(/^Type/i)).toHaveTextContent("lab report");
  });

  it("submits the document type chosen from the Type select", async () => {
    const user = userEvent.setup();
    renderOpen();

    fireEvent.change(screen.getByLabelText(/document name/i), { target: { value: "Discharge" } });
    await user.click(screen.getByLabelText(/^Type/i));
    await user.click(await screen.findByRole("option", { name: "discharge summary" }));

    expect(screen.getByLabelText(/^Type/i)).toHaveTextContent("discharge summary");

    await user.click(screen.getByRole("button", { name: /upload document/i }));

    await waitFor(() => {
      expect(mockMutate).toHaveBeenCalledWith(
        expect.objectContaining({ name: "Discharge", type: "discharge_summary" }),
        expect.any(Object),
      );
    });
  });

  it("toasts 'Document attached' and closes when a file-less upload succeeds", async () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    const onOpenChange = vi.fn();
    renderOpen(onOpenChange);

    fireEvent.change(screen.getByLabelText(/document name/i), { target: { value: "Consent" } });
    fireEvent.click(screen.getByRole("button", { name: /upload document/i }));

    await waitFor(() => expect(mockMutate).toHaveBeenCalled());
    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onSuccess());

    expect(addToast).toHaveBeenCalledWith({ type: "success", title: "Document attached" });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("toasts an error when the upload fails", async () => {
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    renderOpen();

    fireEvent.change(screen.getByLabelText(/document name/i), { target: { value: "Consent" } });
    fireEvent.click(screen.getByRole("button", { name: /upload document/i }));

    await waitFor(() => expect(mockMutate).toHaveBeenCalled());
    const [, options] = mockMutate.mock.calls[0];
    act(() => options.onError());

    expect(addToast).toHaveBeenCalledWith({ type: "error", title: "Failed to upload document" });
  });

  it("toasts an error when the selected file cannot be read", async () => {
    class FailingFileReader {
      onload: (() => void) | null = null;
      onerror: ((e: unknown) => void) | null = null;
      readAsDataURL() {
        this.onerror?.(new Error("read failed"));
      }
    }
    vi.stubGlobal("FileReader", FailingFileReader);
    const addToast = vi.spyOn(toastManager, "add").mockReturnValue("toast-id");
    renderOpen();

    const validFile = new File(["test"], "report.pdf", { type: "application/pdf" });
    fireEvent.change(screen.getByLabelText(/file/i), { target: { files: [validFile] } });
    fireEvent.change(screen.getByLabelText(/document name/i), { target: { value: "Report" } });
    fireEvent.click(screen.getByRole("button", { name: /upload document/i }));

    await waitFor(() => {
      expect(addToast).toHaveBeenCalledWith({ type: "error", title: "Failed to read file" });
    });
    expect(mockMutate).not.toHaveBeenCalled();

    vi.unstubAllGlobals();
  });
});

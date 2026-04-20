import { describe, it, expect, vi, beforeEach } from "vite-plus/test";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { UploadDocumentDialog } from "./UploadDocumentDialog";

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
  });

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
});

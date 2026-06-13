import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { PatientRecordDetail, PatientMedication } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";

// cmdk's Command internals rely on browser APIs not available in JSDOM.
// Stub the Command* components with simple HTML equivalents so we can test
// our own logic (callbacks, content rendering) without fighting the library.
vi.mock("@khanect/ui", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/ui")>();
  return {
    ...actual,
    CommandDialog: ({ open, children }: { open: boolean; children: React.ReactNode }) =>
      open ? (
        <div role="dialog" aria-label="command-palette">
          {children}
        </div>
      ) : null,
    CommandInput: ({ placeholder }: { placeholder?: string }) => (
      <input placeholder={placeholder} />
    ),
    CommandList: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    CommandEmpty: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
    CommandGroup: ({ children, heading }: { children: React.ReactNode; heading?: string }) => (
      <div data-heading={heading}>{children}</div>
    ),
    CommandItem: ({ children, onSelect }: { children: React.ReactNode; onSelect?: () => void }) => (
      <button type="button" onClick={onSelect}>
        {children}
      </button>
    ),
    CommandSeparator: () => <hr />,
  };
});

import { PatientCommandPalette } from "./PatientCommandPalette";

const record: PatientRecordDetail = {
  patient: {
    id: "33333333-3333-4333-8333-333333333333",
    first_name: "Arjun",
    last_name: "Reddy",
    phone: "+919876543210",
    email: undefined,
    date_of_birth: undefined,
    gender: undefined,
    abha_id: undefined,
    created_at: "2026-01-01T08:00:00Z",
    address: undefined,
    emergency_contact: undefined,
    blood_group: undefined,
    allergies: undefined,
    medical_history: undefined,
  },
  vitals: [],
  diagnoses: [
    {
      id: "dx-001",
      recordedAt: "2026-03-01T09:00:00Z",
      code: "I10",
      system: "ICD-10",
      label: "Hypertension",
      status: "active",
      notes: null,
    },
  ],
  clinicalNotes: [],
  appointments: [],
  documents: [],
  tasks: [],
  labResults: [],
  imagingStudies: [],
  abdm: {
    linked: false,
    abhaNumber: null,
    abhaAddress: null,
    kycStatus: null,
    consentStatus: null,
  },
  warnings: [],
};

const medications: PatientMedication[] = [];

describe("PatientCommandPalette", () => {
  it("renders navigate items and patient name placeholder", () => {
    renderWithProviders(
      <PatientCommandPalette
        open={true}
        onOpenChange={vi.fn()}
        record={record}
        medications={medications}
        onGoTab={vi.fn()}
        onRecordVitals={vi.fn()}
        onNewNote={vi.fn()}
        onAddDiagnosis={vi.fn()}
        onPrescribe={vi.fn()}
        onBack={vi.fn()}
        onUploadDoc={vi.fn()}
        onNewAppointment={vi.fn()}
      />,
    );

    expect(screen.getByPlaceholderText(/Arjun Reddy/i)).toBeInTheDocument();
    expect(screen.getByText("Summary")).toBeInTheDocument();
    expect(screen.getByText("Clinical")).toBeInTheDocument();
    expect(screen.getByText("Vitals")).toBeInTheDocument();
    expect(screen.getByText("Clinical Notes")).toBeInTheDocument();
  });

  it("does not render content when closed", () => {
    renderWithProviders(
      <PatientCommandPalette
        open={false}
        onOpenChange={vi.fn()}
        record={record}
        medications={medications}
        onGoTab={vi.fn()}
        onRecordVitals={vi.fn()}
        onNewNote={vi.fn()}
        onAddDiagnosis={vi.fn()}
        onPrescribe={vi.fn()}
        onBack={vi.fn()}
        onUploadDoc={vi.fn()}
        onNewAppointment={vi.fn()}
      />,
    );

    expect(screen.queryByPlaceholderText(/Arjun Reddy/i)).not.toBeInTheDocument();
  });

  it("calls onGoTab with 'summary' when Summary item is selected", async () => {
    const user = userEvent.setup();
    const onGoTab = vi.fn();
    const onOpenChange = vi.fn();

    renderWithProviders(
      <PatientCommandPalette
        open={true}
        onOpenChange={onOpenChange}
        record={record}
        medications={medications}
        onGoTab={onGoTab}
        onRecordVitals={vi.fn()}
        onNewNote={vi.fn()}
        onAddDiagnosis={vi.fn()}
        onPrescribe={vi.fn()}
        onBack={vi.fn()}
        onUploadDoc={vi.fn()}
        onNewAppointment={vi.fn()}
      />,
    );

    await user.click(screen.getByText("Summary"));

    expect(onGoTab).toHaveBeenCalledWith("summary");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("shows diagnoses in 'In this record' section", () => {
    renderWithProviders(
      <PatientCommandPalette
        open={true}
        onOpenChange={vi.fn()}
        record={record}
        medications={medications}
        onGoTab={vi.fn()}
        onRecordVitals={vi.fn()}
        onNewNote={vi.fn()}
        onAddDiagnosis={vi.fn()}
        onPrescribe={vi.fn()}
        onBack={vi.fn()}
        onUploadDoc={vi.fn()}
        onNewAppointment={vi.fn()}
      />,
    );

    expect(screen.getByText("Hypertension")).toBeInTheDocument();
  });

  it("calls onBack when 'Back to patients list' is selected", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();

    renderWithProviders(
      <PatientCommandPalette
        open={true}
        onOpenChange={vi.fn()}
        record={record}
        medications={medications}
        onGoTab={vi.fn()}
        onRecordVitals={vi.fn()}
        onNewNote={vi.fn()}
        onAddDiagnosis={vi.fn()}
        onPrescribe={vi.fn()}
        onBack={onBack}
        onUploadDoc={vi.fn()}
        onNewAppointment={vi.fn()}
      />,
    );

    await user.click(screen.getByText("Back to patients list"));

    expect(onBack).toHaveBeenCalled();
  });
});

import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import type { PatientRecordDetail, PatientMedication } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";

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

type PaletteProps = Parameters<typeof PatientCommandPalette>[0];

function renderPalette(overrides: Partial<PaletteProps> = {}) {
  const props: PaletteProps = {
    open: true,
    onOpenChange: vi.fn(),
    record,
    medications,
    onGoTab: vi.fn(),
    onRecordVitals: vi.fn(),
    onNewNote: vi.fn(),
    onAddDiagnosis: vi.fn(),
    onPrescribe: vi.fn(),
    onBack: vi.fn(),
    onUploadDoc: vi.fn(),
    onNewAppointment: vi.fn(),
    ...overrides,
  };
  renderWithProviders(<PatientCommandPalette {...props} />);
  return props;
}

describe("PatientCommandPalette", () => {
  it("renders navigate items and patient name placeholder", async () => {
    renderPalette();

    expect(await screen.findByPlaceholderText(/Arjun Reddy/i)).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Patient command palette" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Summary" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Clinical" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Vitals" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Clinical Notes" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Visits & Orders" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Lab Results" })).toBeInTheDocument();
  });

  it("labels each command group", async () => {
    renderPalette();

    await screen.findByPlaceholderText(/Arjun Reddy/i);
    for (const heading of ["Navigate", "Actions", "In this record", "Copy"]) {
      expect(screen.getByText(heading)).toBeInTheDocument();
    }
  });

  it("does not render content when closed", () => {
    renderPalette({ open: false });

    expect(screen.queryByPlaceholderText(/Arjun Reddy/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Summary" })).not.toBeInTheDocument();
  });

  it("calls onGoTab with 'summary' when Summary item is selected", async () => {
    const user = userEvent.setup();
    const props = renderPalette();

    await user.click(await screen.findByRole("option", { name: "Summary" }));

    expect(props.onGoTab).toHaveBeenCalledWith("summary");
    expect(props.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("runs the highlighted command on Enter after filtering", async () => {
    const user = userEvent.setup();
    const props = renderPalette();

    const input = await screen.findByPlaceholderText(/Arjun Reddy/i);
    await user.type(input, "record vitals");

    expect(screen.getByRole("option", { name: "Record vitals" })).toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Summary" })).not.toBeInTheDocument();

    await user.keyboard("{Enter}");

    expect(props.onRecordVitals).toHaveBeenCalledTimes(1);
    expect(props.onOpenChange).toHaveBeenCalledWith(false);
  });

  it("shows the empty state when nothing matches", async () => {
    const user = userEvent.setup();
    renderPalette();

    await user.type(await screen.findByPlaceholderText(/Arjun Reddy/i), "zzzz-no-match");

    expect(screen.getByText("No results found.")).toBeInTheDocument();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });

  it("shows diagnoses in 'In this record' section and finds them by code", async () => {
    const user = userEvent.setup();
    const props = renderPalette();

    const option = await screen.findByRole("option", { name: /Hypertension/ });
    expect(within(option).getByText("I10")).toBeInTheDocument();

    await user.type(screen.getByPlaceholderText(/Arjun Reddy/i), "I10");
    await user.click(screen.getByRole("option", { name: /Hypertension/ }));

    expect(props.onGoTab).toHaveBeenCalledWith("clinical");
  });

  it("only renders optional actions when their handlers are provided", async () => {
    const user = userEvent.setup();
    const onNewLabOrder = vi.fn();
    const onCreateReferral = vi.fn();

    renderPalette({ onNewLabOrder, onCreateReferral });

    await user.click(await screen.findByRole("option", { name: "New lab order" }));
    expect(onNewLabOrder).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("option", { name: "Refer patient" }));
    expect(onCreateReferral).toHaveBeenCalledTimes(1);
  });

  it("hides optional actions without handlers", async () => {
    renderPalette();

    await screen.findByPlaceholderText(/Arjun Reddy/i);
    expect(screen.queryByRole("option", { name: "New lab order" })).not.toBeInTheDocument();
    expect(screen.queryByRole("option", { name: "Refer patient" })).not.toBeInTheDocument();
  });

  it("copies the patient ID and phone number", async () => {
    const user = userEvent.setup();
    const writeText = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue(undefined);
    const props = renderPalette();

    await user.click(await screen.findByRole("option", { name: "Copy patient ID" }));
    expect(writeText).toHaveBeenCalledWith(record.patient.id);
    expect(props.onOpenChange).toHaveBeenCalledWith(false);

    await user.click(screen.getByRole("option", { name: "Copy phone number" }));
    expect(writeText).toHaveBeenCalledWith("+919876543210");

    writeText.mockRestore();
  });

  it("calls onBack when 'Back to patients list' is selected", async () => {
    const user = userEvent.setup();
    const props = renderPalette();

    await user.click(await screen.findByRole("option", { name: "Back to patients list" }));

    expect(props.onBack).toHaveBeenCalled();
  });
});

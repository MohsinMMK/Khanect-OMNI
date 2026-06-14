import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRechartsMock } from "@/test/mocks/recharts";
import type { PatientRecordDetail, PatientMedication, DataLayerRuntime } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

vi.mock("recharts", () => createRechartsMock());

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return { ...actual, useNavigate: () => vi.fn() };
});

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  return {
    ...actual,
    useRecordVitalMutation: () => ({ mutate: vi.fn(), isPending: false }),
    useAddClinicalNoteMutation: () => ({ mutate: vi.fn(), isPending: false }),
    useAddDiagnosisMutation: () => ({ mutate: vi.fn(), isPending: false }),
    useUpdateDiagnosisMutation: () => ({ mutate: vi.fn(), isPending: false }),
    usePrescribeMedicationMutation: () => ({ mutate: vi.fn(), isPending: false }),
    useUpdatePatientMutation: () => ({ mutate: vi.fn(), isPending: false }),
    useUploadPatientDocumentMutation: () => ({ mutate: vi.fn(), isPending: false }),
    useCreateAppointmentMutation: () => ({ mutate: vi.fn(), isPending: false }),
    usePatientLabResultsQuery: () => ({ data: { orders: [] }, isLoading: false }),
  };
});

import { PatientWorkspace } from "./PatientWorkspace";

const record: PatientRecordDetail = {
  patient: {
    id: "33333333-3333-4333-8333-333333333333",
    first_name: "Arjun",
    last_name: "Reddy",
    phone: "+919876543210",
    email: "arjun@example.test",
    date_of_birth: "1980-05-15",
    gender: "male",
    abha_id: "12345678901234",
    created_at: "2026-01-01T08:00:00Z",
    address: "Hyderabad",
    emergency_contact: "Priya +919999999999",
    blood_group: "O+",
    allergies: "Penicillin",
    medical_history: "HTN",
  },
  vitals: [
    {
      id: "55555555-5555-4555-8555-555555555555",
      recordedAt: "2026-04-12T07:45:00Z",
      temperatureC: 37.2,
      pulseBpm: 82,
      systolicBp: 130,
      diastolicBp: 85,
      oxygenSaturationPct: 98,
      respiratoryRateBpm: 16,
      notes: null,
    },
  ],
  diagnoses: [
    {
      id: "77777777-7777-4777-8777-777777777777",
      recordedAt: "2026-03-01T09:00:00Z",
      code: "I10",
      system: "ICD-10",
      label: "Hypertension",
      status: "active",
      notes: null,
    },
  ],
  clinicalNotes: [
    {
      id: "99999999-9999-4999-8999-999999999999",
      recordedAt: "2026-04-10T10:30:00Z",
      authorName: "Dr. Mehta",
      noteType: "progress",
      title: "Follow-up note",
      body: "Patient stable on current medications.",
    },
  ],
  appointments: [
    {
      id: "appt-001",
      scheduled_at: "2027-05-01T10:30:00Z",
      status: "scheduled",
      reason: "Follow up",
      notes: null,
    },
  ],
  documents: [],
  tasks: [
    {
      id: "task-001",
      title: "Review BP logs",
      status: "pending",
      priority: "high",
      due_at: "2026-04-20T12:00:00Z",
    },
  ],
  labResults: [],
  imagingStudies: [],
  abdm: {
    linked: true,
    abhaNumber: "12345678901234",
    abhaAddress: "arjun@abdm",
    kycStatus: "VERIFIED",
    consentStatus: "GRANTED",
  },
  warnings: [],
};

const medications: PatientMedication[] = [
  {
    id: "med-001",
    prescribedAt: "2026-03-01T09:00:00Z",
    name: "Metformin",
    genericName: null,
    dosage: "500mg",
    frequency: "Twice daily",
    route: "Oral",
    durationDays: null,
    status: "active",
    instructions: "After meals",
    prescriberName: "Dr. Mehta",
  },
];

const mockRuntime = {} as DataLayerRuntime;

describe("PatientWorkspace", () => {
  it("renders patient name in the identity rail", () => {
    renderWithProviders(
      <PatientWorkspace record={record} medications={medications} runtime={mockRuntime} />,
    );

    // Name appears in the identity rail (left column, compact card, etc.)
    expect(screen.getAllByText("Arjun Reddy").length).toBeGreaterThan(0);
  });

  it("renders one record-backed clinical notes tab and no duplicate notes tab", () => {
    renderWithProviders(
      <PatientWorkspace record={record} medications={medications} runtime={mockRuntime} />,
    );

    expect(screen.getByRole("tab", { name: "Summary" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Clinical" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Vitals" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Clinical Notes" })).toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: "Notes" })).not.toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /Visits/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Billing" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Lab" })).toBeInTheDocument();
  });

  it("shows the allergy banner when patient has allergies", () => {
    renderWithProviders(
      <PatientWorkspace record={record} medications={medications} runtime={mockRuntime} />,
    );

    // "Allergy alert:" is only in the banner, not the identity rail
    expect(screen.getByText(/Allergy alert:/i)).toBeInTheDocument();
  });

  it("switches to the Clinical tab and shows active problems", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <PatientWorkspace record={record} medications={medications} runtime={mockRuntime} />,
    );

    await user.click(screen.getByRole("tab", { name: "Clinical" }));

    // "Active problems" (lowercase p) is the clinical tab CardTitle — distinct from
    // the identity rail's "Active Problems" uppercase section label
    expect(screen.getByText("Active problems")).toBeInTheDocument();
    // The Resolve button only appears in the clinical tab's active dx list
    expect(screen.getByRole("button", { name: "Resolve" })).toBeInTheDocument();
  });

  it("switches to the Clinical Notes tab and shows the record note title", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <PatientWorkspace record={record} medications={medications} runtime={mockRuntime} />,
    );

    await user.click(screen.getByRole("tab", { name: "Clinical Notes" }));

    expect(screen.getAllByText("Follow-up note").length).toBeGreaterThanOrEqual(1);
  });

  it("does not import the static clinical notes mock surface", () => {
    const source = readFileSync(path.resolve(__dirname, "PatientWorkspace.tsx"), "utf8");

    expect(source).not.toContain("ClinicalNotesTab");
    expect(source).toContain("NotesTab");
    expect(source).toContain("record={record}");
  });

  it("switches to the Billing tab and shows empty state", async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <PatientWorkspace record={record} medications={medications} runtime={mockRuntime} />,
    );

    await user.click(screen.getByRole("tab", { name: "Billing" }));

    expect(screen.getByText("No billing data")).toBeInTheDocument();
  });
});

/**
 * Test fixtures for rendering the real PatientWorkspace (PatientWorkspace.test.tsx
 * and the shell-level Cmd/Ctrl+K test). Not imported by app code.
 */
import { vi } from "vite-plus/test";
import type { DataLayerRuntime, PatientMedication, PatientRecordDetail } from "@khanect/data-layer";

export const workspaceRecord: PatientRecordDetail = {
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

export const workspaceMedications: PatientMedication[] = [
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

export const workspaceRuntime = {} as DataLayerRuntime;

const idleMutation = () => ({ mutate: vi.fn(), isPending: false });

/** Data-layer hooks PatientWorkspace calls, stubbed so it renders without a backend. */
export function workspaceDataLayerHooks() {
  return {
    useRecordVitalMutation: idleMutation,
    useAddClinicalNoteMutation: idleMutation,
    useAddDiagnosisMutation: idleMutation,
    useUpdateDiagnosisMutation: idleMutation,
    usePrescribeMedicationMutation: idleMutation,
    useUpdatePatientMutation: idleMutation,
    useUploadPatientDocumentMutation: idleMutation,
    useCreateAppointmentMutation: idleMutation,
    usePatientLabResultsQuery: () => ({ data: { orders: [] }, isLoading: false }),
  };
}

import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import type { PatientRecordDetail } from "@khanect/data-layer";
import { renderWithProviders } from "@/test/utils";
import { PatientTimelineFeed } from "./PatientTimelineFeed";

function buildRecord(overrides: Partial<PatientRecordDetail> = {}): PatientRecordDetail {
  return {
    patient: {
      id: "11111111-1111-4111-8111-111111111111",
      first_name: "Test",
      last_name: "User",
      date_of_birth: "1990-01-01",
      gender: "male",
      phone: "1234567890",
      email: "test@example.com",
      abha_id: undefined,
      created_at: "2024-01-01T00:00:00Z",
      address: null,
      emergency_contact: null,
      emergency_contact_name: null,
      emergency_contact_phone: null,
      blood_group: null,
      allergies: null,
      medical_history: null,
      updated_at: undefined,
      appointments: [],
      tasks: [],
      currentBed: null,
    },
    appointments: [],
    documents: [],
    tasks: [],
    vitals: [],
    labResults: [],
    diagnoses: [],
    imagingStudies: [],
    clinicalNotes: [],
    abdm: {
      linked: false,
      abhaNumber: null,
      abhaAddress: null,
      kycStatus: null,
      consentStatus: null,
    },
    warnings: [],
    ...overrides,
  } as PatientRecordDetail;
}

describe("PatientTimelineFeed", () => {
  it("renders empty state when no events", () => {
    renderWithProviders(<PatientTimelineFeed record={buildRecord()} />);
    expect(screen.getByText("No recent activity.")).toBeInTheDocument();
  });

  it("renders at most 6 events sorted by recency", () => {
    const record = buildRecord({
      vitals: [
        {
          id: "v1",
          recordedAt: "2025-01-15T10:00:00Z",
          temperatureC: 37,
          pulseBpm: 72,
          systolicBp: 120,
          diastolicBp: 80,
          oxygenSaturationPct: 98,
          respiratoryRateBpm: 16,
          notes: null,
        },
        {
          id: "v2",
          recordedAt: "2025-01-11T10:00:00Z",
          temperatureC: 36,
          pulseBpm: 70,
          systolicBp: 118,
          diastolicBp: 78,
          oxygenSaturationPct: 99,
          respiratoryRateBpm: 15,
          notes: null,
        },
      ],
      clinicalNotes: [
        {
          id: "n1",
          recordedAt: "2025-01-14T10:00:00Z",
          authorName: "Dr A",
          authorId: null,
          noteType: "progress",
          title: "Note 1",
          body: "Body 1",
        },
        {
          id: "n2",
          recordedAt: "2025-01-10T10:00:00Z",
          authorName: "Dr B",
          authorId: null,
          noteType: "assessment",
          title: "Note 2",
          body: "Body 2",
        },
      ],
      diagnoses: [
        {
          id: "d1",
          recordedAt: "2025-01-13T10:00:00Z",
          code: null,
          system: null,
          label: "Diagnosis 1",
          status: "active",
          notes: null,
        },
        {
          id: "d2",
          recordedAt: "2025-01-09T10:00:00Z",
          code: null,
          system: null,
          label: "Diagnosis 2",
          status: "active",
          notes: null,
        },
      ],
      appointments: [
        {
          id: "a1",
          scheduled_at: "2025-01-12T10:00:00Z",
          status: "scheduled",
          reason: "Appt 1",
          notes: null,
        },
        {
          id: "a2",
          scheduled_at: "2025-01-08T10:00:00Z",
          status: "scheduled",
          reason: "Appt 2",
          notes: null,
        },
      ],
    });
    renderWithProviders(<PatientTimelineFeed record={record} />);
    const list = screen.getByRole("list", { name: "Recent activity" });
    expect(within(list).getAllByRole("listitem")).toHaveLength(6);

    const dates = screen.getAllByText(/\d{2}\s+Jan/i);
    expect(dates).toHaveLength(6);
    expect(dates[0]).toHaveTextContent("15 Jan");
    // machine-readable timestamp on each date
    expect(dates[0].tagName).toBe("TIME");
    expect(dates[0]).toHaveAttribute("dateTime", "2025-01-15T10:00:00Z");
  });

  it("sits in a coss CardFrame titled Recent activity", () => {
    renderWithProviders(<PatientTimelineFeed record={buildRecord()} />);

    const title = screen.getByText("Recent activity");
    expect(title).toHaveAttribute("data-slot", "card-frame-title");
    expect(screen.getByText("No recent activity.").closest('[data-slot="card-frame"]')).not.toBeNull();
  });

  it("renders all event kinds with their icons", () => {
    const record = buildRecord({
      vitals: [
        {
          id: "v1",
          recordedAt: "2025-01-01T00:00:00Z",
          temperatureC: 37,
          pulseBpm: 72,
          systolicBp: 120,
          diastolicBp: 80,
          oxygenSaturationPct: 98,
          respiratoryRateBpm: 16,
          notes: null,
        },
      ],
      clinicalNotes: [
        {
          id: "n1",
          recordedAt: "2025-01-02T00:00:00Z",
          authorName: "Dr A",
          authorId: null,
          noteType: "progress",
          title: "Progress note",
          body: "Body",
        },
      ],
      diagnoses: [
        {
          id: "d1",
          recordedAt: "2025-01-03T00:00:00Z",
          code: null,
          system: null,
          label: "Hypertension",
          status: "active",
          notes: null,
        },
      ],
      appointments: [
        {
          id: "a1",
          scheduled_at: "2025-01-04T00:00:00Z",
          status: "scheduled",
          reason: "Checkup",
          notes: null,
        },
      ],
    });
    renderWithProviders(<PatientTimelineFeed record={record} />);
    expect(screen.getByText("Checkup")).toBeInTheDocument();
    expect(screen.getByText("Hypertension")).toBeInTheDocument();
    expect(screen.getByText("Progress note")).toBeInTheDocument();
    expect(screen.getByText("Vitals recorded")).toBeInTheDocument();
  });
});

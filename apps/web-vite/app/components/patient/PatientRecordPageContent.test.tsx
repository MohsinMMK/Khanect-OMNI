import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { createRechartsMock } from "@/test/mocks/recharts";
import type { PatientRecordDetail } from "@khanect/data-layer";

vi.mock("recharts", () => createRechartsMock());

import { PatientRecordPageContent } from "./PatientRecordPageContent";

const record: PatientRecordDetail = {
  patient: {
    id: "33333333-3333-4333-8333-333333333333",
    first_name: "Neha",
    last_name: "Rao",
    phone: "+919876543210",
    email: "neha@example.test",
    date_of_birth: "1990-01-01",
    gender: "female",
    abha_id: "12345678901234",
    created_at: "2026-04-12T08:00:00Z",
    address: "Hyderabad",
    emergency_contact: "Arun +919999999999",
    blood_group: "B+",
    allergies: "Penicillin",
    medical_history: "Asthma",
  },
  appointments: [
    {
      id: "appt-001",
      scheduled_at: "2026-04-11T10:30:00Z",
      status: "completed",
      reason: "Follow up",
      notes: "Stable",
    },
  ],
  documents: [
    {
      id: "44444444-4444-4444-8444-444444444444",
      name: "CBC report.pdf",
      type: "lab_report",
      patientId: "33333333-3333-4333-8333-333333333333",
      uploadedBy: "Lab",
      createdAt: "2026-04-11T11:00:00Z",
      sizeBytes: 2048,
    },
  ],
  tasks: [
    {
      id: "task-001",
      title: "Review vitals",
      status: "pending",
      priority: "high",
      due_at: "2026-04-12T12:00:00Z",
    },
  ],
  vitals: [
    {
      id: "55555555-5555-4555-8555-555555555555",
      recordedAt: "2026-04-12T07:45:00Z",
      temperatureC: 37.2,
      pulseBpm: 82,
      systolicBp: 120,
      diastolicBp: 78,
      oxygenSaturationPct: 98,
      respiratoryRateBpm: 16,
      notes: null,
    },
  ],
  labResults: [
    {
      id: "66666666-6666-4666-8666-666666666666",
      resultedAt: "2026-04-11T09:30:00Z",
      testName: "CBC",
      status: "final",
      resultValue: "Normal",
      referenceRange: null,
      unit: null,
      interpretation: "normal",
      notes: null,
    },
  ],
  diagnoses: [
    {
      id: "77777777-7777-4777-8777-777777777777",
      recordedAt: "2026-04-10T09:00:00Z",
      code: "5A11",
      system: "ICD-11",
      label: "Dental caries",
      status: "active",
      notes: null,
    },
  ],
  imagingStudies: [
    {
      id: "88888888-8888-4888-8888-888888888888",
      performedAt: "2026-04-10T10:00:00Z",
      modality: "X-ray",
      title: "Panoramic dental X-ray",
      status: "available",
      reportSummary: "No acute findings",
      documentId: null,
    },
  ],
  clinicalNotes: [
    {
      id: "99999999-9999-4999-8999-999999999999",
      recordedAt: "2026-04-10T10:30:00Z",
      authorName: "Dr. Iyer",
      noteType: "progress",
      title: "Progress note",
      body: "Reviewed symptoms and care plan.",
    },
  ],
  abdm: {
    linked: true,
    abhaNumber: "12345678901234",
    abhaAddress: "neha@abdm",
    kycStatus: "VERIFIED",
    consentStatus: "GRANTED",
  },
  warnings: ["Clinical notes partially loaded."],
};

describe("PatientRecordPageContent", () => {
  it("renders the patient identity, clinical modules, and warnings", () => {
    render(<PatientRecordPageContent record={record} onBack={vi.fn()} />);

    expect(screen.getByRole("heading", { name: "Neha Rao" })).toBeInTheDocument();
    expect(screen.getByText("ABHA 12345678901234")).toBeInTheDocument();
    expect(screen.getByText("Penicillin")).toBeInTheDocument();
    expect(screen.getByText("Latest vitals")).toBeInTheDocument();
    expect(screen.getByText("CBC")).toBeInTheDocument();
    expect(screen.getByText("Dental caries")).toBeInTheDocument();
    expect(screen.getByText("CBC report.pdf")).toBeInTheDocument();
    expect(screen.getByText("Clinical notes partially loaded.")).toBeInTheDocument();
  });

  it("builds the identity header and modules from coss Card and Frame parts", () => {
    render(<PatientRecordPageContent record={record} onBack={vi.fn()} />);

    const heading = screen.getByRole("heading", { name: "Neha Rao" });
    expect(heading.closest("[data-slot=card]")).not.toBeNull();

    // Identity facts are a coss Frame list, one FramePanel per fact.
    const identity = screen.getByRole("list", { name: "Identity and safety" });
    expect(identity).toHaveAttribute("data-slot", "frame");
    expect(within(identity).getAllByRole("listitem")).toHaveLength(4);
    expect(within(identity).getByText("Penicillin").closest("[data-slot=frame-panel]")).not.toBeNull();

    // Timeline entries are FramePanels in a Frame list.
    const timeline = screen.getByRole("list", { name: "Record timeline" });
    expect(timeline).toHaveAttribute("data-slot", "frame");
    expect(within(timeline).getAllByRole("listitem")).toHaveLength(5);
  });

  it("keeps the back button a labelled coss Button", async () => {
    const user = userEvent.setup();
    const onBack = vi.fn();
    render(<PatientRecordPageContent record={record} onBack={onBack} />);

    const back = screen.getByRole("button", { name: "Back to patients" });
    expect(back).toHaveAttribute("data-slot", "button");
    await user.click(back);
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("switches to the notes tab", async () => {
    const user = userEvent.setup();
    render(<PatientRecordPageContent record={record} onBack={vi.fn()} />);

    await user.click(screen.getByRole("tab", { name: "Clinical notes" }));

    expect(screen.getByText("Progress note")).toBeInTheDocument();
    expect(screen.getByText("Reviewed symptoms and care plan.")).toBeInTheDocument();
    expect(screen.getByText("Progress note").closest("[data-slot=frame-panel]")).not.toBeNull();
  });
});

import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("../supabase/server", () => ({
  createSupabaseServiceClient: vi.fn(),
}));

import { createSupabaseServiceClient } from "../supabase/server";
import { fetchTenantPatientById, fetchTenantPatientRecordById } from "./patients-data";

const TENANT_ID = "00000000-0000-4000-8000-000000000001";
const PATIENT_ID = "00000000-0000-4000-8000-000000000002";

type ChainResult = { data: unknown; error: Error | null };

function makeChain(result: ChainResult) {
  return {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    maybeSingle: vi.fn().mockResolvedValue(result),
    single: vi.fn().mockResolvedValue(result),
    // eslint-disable-next-line unicorn/no-thenable -- PostgREST query builders are awaitable chains.
    then(resolve: (value: ChainResult) => unknown) {
      return Promise.resolve(resolve(result));
    },
  };
}

describe("fetchTenantPatientRecordById", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when tenantId is missing", async () => {
    await expect(fetchTenantPatientRecordById({ tenantId: "", id: PATIENT_ID })).rejects.toThrow(
      "tenantId is required",
    );
  });

  it("scopes every patient record query to tenant and patient", async () => {
    const chains = {
      patients: makeChain({
        data: {
          id: PATIENT_ID,
          first_name: "Neha",
          last_name: "Rao",
          phone: "+919876543210",
          email: "neha@example.test",
          date_of_birth: "1990-01-01",
          gender: "female",
          address_line1: "12 Clinic Road",
          address_line2: "Banjara Hills",
          city: "Hyderabad",
          state: "Telangana",
          postal_code: "500034",
          country: "India",
          emergency_contact_name: "Arun",
          emergency_contact_phone: "+919999999999",
          blood_type: "B+",
          allergies: ["Penicillin"],
          medical_history: "Asthma",
          abha_number: "12345678901234",
          created_at: "2026-04-12T08:00:00Z",
          updated_at: "2026-04-12T08:30:00Z",
        },
        error: null,
      }),
      appointments: makeChain({
        data: [
          {
            id: "appt-001",
            scheduled_at: "2026-04-11T10:30:00Z",
            status: "completed",
            reason: "Follow up",
            notes: "Stable",
          },
        ],
        error: null,
      }),
      tasks: makeChain({ data: [], error: null }),
      documents: makeChain({ data: [], error: null }),
      patient_vitals: makeChain({ data: [], error: null }),
      patient_lab_results: makeChain({ data: [], error: null }),
      patient_diagnoses: makeChain({ data: [], error: null }),
      patient_imaging_studies: makeChain({ data: [], error: null }),
      patient_clinical_notes: makeChain({ data: [], error: null }),
      abdm_abha_records: makeChain({ data: null, error: null }),
      abdm_consent_artifacts: makeChain({ data: null, error: null }),
    };
    const from = vi.fn().mockImplementation((table: keyof typeof chains) => chains[table]);
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ from } as any);

    const result = await fetchTenantPatientRecordById({ tenantId: TENANT_ID, id: PATIENT_ID });

    expect(result.patient).toMatchObject({
      id: PATIENT_ID,
      first_name: "Neha",
      abha_id: "12345678901234",
      address: "12 Clinic Road, Banjara Hills, Hyderabad, Telangana, 500034, India",
      emergency_contact: "Arun +919999999999",
      blood_group: "B+",
      allergies: "Penicillin",
    });
    expect(result.appointments).toHaveLength(1);
    expect(result.warnings).toEqual([]);
    expect(chains.patients.eq).toHaveBeenCalledWith("tenant_id", TENANT_ID);
    expect(chains.patients.eq).toHaveBeenCalledWith("id", PATIENT_ID);
    const patientSelect = vi.mocked(chains.patients.select).mock.calls[0]?.[0] as string;
    expect(patientSelect).toContain("address_line1");
    expect(patientSelect).toContain("blood_type");
    expect(patientSelect).not.toContain("address,");
    expect(patientSelect).not.toContain("emergency_contact,");
    expect(patientSelect).not.toContain("blood_group");
    for (const [table, chain] of Object.entries(chains)) {
      if (table === "patients") continue;
      expect(chain.eq).toHaveBeenCalledWith("tenant_id", TENANT_ID);
      expect(chain.eq).toHaveBeenCalledWith("patient_id", PATIENT_ID);
    }
  });

  it("returns warnings when optional clinical modules are unavailable", async () => {
    const patientChain = makeChain({
      data: {
        id: PATIENT_ID,
        first_name: "Neha",
        last_name: "Rao",
        created_at: "2026-04-12T08:00:00Z",
      },
      error: null,
    });
    const failingVitals = makeChain({ data: null, error: new Error("missing table") });
    const empty = makeChain({ data: [], error: null });
    const emptySingle = makeChain({ data: null, error: null });
    const from = vi.fn().mockImplementation((table: string) => {
      if (table === "patients") return patientChain;
      if (table === "patient_vitals") return failingVitals;
      if (table === "abdm_abha_records" || table === "abdm_consent_artifacts") return emptySingle;
      return empty;
    });
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ from } as any);

    const result = await fetchTenantPatientRecordById({ tenantId: TENANT_ID, id: PATIENT_ID });

    expect(result.vitals).toEqual([]);
    expect(result.warnings).toContain("Vitals could not be loaded.");
  });

  it("maps canonical patient schema columns in the thin patient detail fetch", async () => {
    const patientChain = makeChain({
      data: {
        id: PATIENT_ID,
        first_name: "Neha",
        last_name: "Rao",
        phone: "+919876543210",
        email: "neha@example.test",
        date_of_birth: "1990-01-01",
        gender: "female",
        address_line1: "12 Clinic Road",
        address_line2: null,
        city: "Hyderabad",
        state: "Telangana",
        postal_code: "500034",
        country: "India",
        emergency_contact_name: "Arun",
        emergency_contact_phone: "+919999999999",
        abha_number: "12345678901234",
        created_at: "2026-04-12T08:00:00Z",
      },
      error: null,
    });
    const from = vi.fn().mockImplementation((table: string) => {
      if (table === "patients") return patientChain;
      throw new Error(`unexpected table ${table}`);
    });
    vi.mocked(createSupabaseServiceClient).mockReturnValue({ from } as any);

    const result = await fetchTenantPatientById({ tenantId: TENANT_ID, id: PATIENT_ID });

    expect(result).toMatchObject({
      id: PATIENT_ID,
      address: "12 Clinic Road, Hyderabad, Telangana, 500034, India",
      emergency_contact: "Arun +919999999999",
      abha_id: "12345678901234",
    });
    const patientSelect = vi.mocked(patientChain.select).mock.calls[0]?.[0] as string;
    expect(patientSelect).toContain("address_line1");
    expect(patientSelect).not.toContain("address,");
    expect(patientSelect).not.toContain("emergency_contact,");
  });
});

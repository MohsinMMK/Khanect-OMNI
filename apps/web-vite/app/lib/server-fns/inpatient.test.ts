import { describe, it, expect, vi, beforeEach } from "vite-plus/test";

vi.mock("../supabase/request.server", () => ({
  createRequestSupabaseServerClient: vi.fn(),
}));

vi.mock("./middleware/tenant-context", () => ({
  tenantFunctionMiddleware: {},
}));

vi.mock("./middleware/audit", () => ({
  auditMutationMiddleware: {},
  logAuditEvent: vi.fn().mockResolvedValue(undefined),
}));

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import {
  admitTenantPatient,
  dischargeTenantPatient,
  updateTenantBedStatus,
} from "../server/inpatient-data";

const VALID_TENANT_ID = "00000000-0000-0000-0000-000000000001";
const VALID_USER_ID = "00000000-0000-0000-0000-000000000002";
const VALID_PATIENT_ID = "00000000-0000-0000-0000-000000000003";
const VALID_BED_ID = "00000000-0000-0000-0000-000000000004";
const VALID_WARD_ID = "00000000-0000-0000-0000-000000000005";

describe("admitTenantPatient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when tenantId is missing", async () => {
    await expect(
      admitTenantPatient(
        { tenantId: "", userId: VALID_USER_ID, role: "provider" },
        {
          patientId: VALID_PATIENT_ID,
          wardId: VALID_WARD_ID,
          bedId: VALID_BED_ID,
          admissionDiagnosis: "Pneumonia",
          expectedStayDays: 3,
        },
      ),
    ).rejects.toThrow("tenantId is required");
  });

  it("updates bed status to occupied and inserts admission on success", async () => {
    const bedSelectEq = vi.fn().mockReturnThis();
    const bedSingle = vi.fn().mockResolvedValue({
      data: { id: VALID_BED_ID, status: "available", patient_id: null },
      error: null,
    });
    const bedUpdateEq = vi.fn().mockResolvedValue({ error: null });

    const from = vi.fn().mockImplementation((table: string) => {
      if (table === "beds") {
        return {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockImplementation((col: string) => {
            if (col === "id") return { eq: bedSelectEq, single: bedSingle };
            return { update: vi.fn().mockReturnThis(), eq: bedUpdateEq };
          }),
          update: vi.fn().mockReturnThis(),
        };
      }
      if (table === "admissions") {
        return {
          insert: vi.fn().mockResolvedValue({ error: null }),
        };
      }
      return {};
    });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await admitTenantPatient(
      { tenantId: VALID_TENANT_ID, userId: VALID_USER_ID, role: "provider" },
      {
        patientId: VALID_PATIENT_ID,
        wardId: VALID_WARD_ID,
        bedId: VALID_BED_ID,
        admissionDiagnosis: "Pneumonia",
        expectedStayDays: 3,
      },
    );

    expect(result.success).toBe(true);
    expect(result.bedId).toBe(VALID_BED_ID);
    expect(from).toHaveBeenCalledWith("beds");
    expect(from).toHaveBeenCalledWith("admissions");
  });
});

describe("dischargeTenantPatient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when tenantId is missing", async () => {
    await expect(
      dischargeTenantPatient(
        { tenantId: "", userId: VALID_USER_ID, role: "provider" },
        {
          patientId: VALID_PATIENT_ID,
          dischargeSummary: "Recovered",
        },
      ),
    ).rejects.toThrow("tenantId is required");
  });

  it("sets discharge summary and moves bed to cleaning", async () => {
    const admissionSelectChain = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      is: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: { id: "admission-1", bed_id: VALID_BED_ID },
        error: null,
      }),
      update: vi.fn().mockReturnThis(),
    };

    const bedUpdateChain = {
      update: vi.fn().mockImplementation(() => {
        return {
          eq: vi.fn().mockImplementation(() => {
            return { eq: vi.fn().mockResolvedValue({ error: null }) };
          }),
        };
      }),
    };

    const from = vi.fn().mockImplementation((table: string) => {
      if (table === "admissions") {
        return admissionSelectChain;
      }
      if (table === "discharge_summaries") {
        return {
          insert: vi.fn().mockResolvedValue({ error: null }),
        };
      }
      if (table === "beds") {
        return bedUpdateChain;
      }
      return {};
    });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await dischargeTenantPatient(
      { tenantId: VALID_TENANT_ID, userId: VALID_USER_ID, role: "provider" },
      {
        patientId: VALID_PATIENT_ID,
        dischargeSummary: "Recovered",
      },
    );

    expect(result.success).toBe(true);
    expect(result.patientId).toBe(VALID_PATIENT_ID);
    expect(from).toHaveBeenCalledWith("admissions");
    expect(from).toHaveBeenCalledWith("beds");
  });
});

describe("updateTenantBedStatus", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when tenantId is missing", async () => {
    await expect(
      updateTenantBedStatus(
        { tenantId: "", userId: VALID_USER_ID, role: "facilities" },
        { bedId: VALID_BED_ID, status: "available" },
      ),
    ).rejects.toThrow("tenantId is required");
  });

  it("rejects direct occupied-to-available transition", async () => {
    const from = vi.fn().mockImplementation(() => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      single: vi.fn().mockResolvedValue({
        data: { status: "occupied" },
        error: null,
      }),
    }));

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    await expect(
      updateTenantBedStatus(
        { tenantId: VALID_TENANT_ID, userId: VALID_USER_ID, role: "facilities" },
        { bedId: VALID_BED_ID, status: "available" },
      ),
    ).rejects.toThrow("Bed must be discharged before becoming available");
  });

  it("allows cleaning-to-available transition", async () => {
    const from = vi.fn().mockImplementation(() => {
      const chain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockImplementation(() => {
          return {
            ...chain,
            single: vi.fn().mockResolvedValue({ data: { status: "cleaning" }, error: null }),
          };
        }),
        update: vi.fn().mockReturnThis(),
      };
      return chain;
    });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await updateTenantBedStatus(
      { tenantId: VALID_TENANT_ID, userId: VALID_USER_ID, role: "facilities" },
      { bedId: VALID_BED_ID, status: "available" },
    );

    expect(result.success).toBe(true);
  });
});

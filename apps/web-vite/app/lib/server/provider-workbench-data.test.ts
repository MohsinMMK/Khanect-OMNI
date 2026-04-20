import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("../supabase/request.server", () => ({
  createRequestSupabaseServerClient: vi.fn(),
}));

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { fetchTenantProviderAlerts, fetchTenantProviderTasks } from "./provider-workbench-data";

const TENANT_ID = "00000000-0000-4000-8000-000000000001";
const PROVIDER_ID = "00000000-0000-4000-8000-000000000002";

function makeResolvedChain(data: unknown[], error: Error | null = null) {
  const chain = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    in: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue({ data, error }),
  };
  return chain;
}

describe("fetchTenantProviderTasks", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when tenantId is missing", async () => {
    await expect(
      fetchTenantProviderTasks({
        tenantId: "",
        profileId: PROVIDER_ID,
        role: "provider",
        input: undefined,
      }),
    ).rejects.toThrow("tenantId is required");
  });

  it("scopes provider task queries to tenant and assigned provider", async () => {
    const tasksChain = makeResolvedChain([
      {
        id: "task-001",
        tenant_id: TENANT_ID,
        assigned_to: PROVIDER_ID,
        created_by: "00000000-0000-4000-8000-000000000003",
        title: "Review lab results",
        description: "CBC ready for review",
        priority: "high",
        status: "pending",
        due_at: "2026-04-11T10:00:00Z",
        completed_at: null,
        created_at: "2026-04-11T08:00:00Z",
        updated_at: "2026-04-11T08:15:00Z",
      },
    ]);
    const from = vi.fn().mockReturnValue(tasksChain);
    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({ from } as any);

    const result = await fetchTenantProviderTasks({
      tenantId: TENANT_ID,
      profileId: PROVIDER_ID,
      role: "provider",
      input: { status: "pending", limit: 10, offset: 0 },
    });

    expect(from).toHaveBeenCalledWith("tasks");
    expect(tasksChain.eq).toHaveBeenCalledWith("tenant_id", TENANT_ID);
    expect(tasksChain.eq).toHaveBeenCalledWith("assigned_to", PROVIDER_ID);
    expect(tasksChain.eq).toHaveBeenCalledWith("status", "pending");
    expect(result.data).toHaveLength(1);
    expect(result.data[0]).toMatchObject({
      id: "task-001",
      title: "Review lab results",
      priority: "high",
      status: "pending",
    });
  });
});

describe("fetchTenantProviderAlerts", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("maps compliance alerts and urgent assigned tasks to mobile alert contract", async () => {
    const complianceChain = makeResolvedChain([
      {
        id: "alert-001",
        alert_type: "consent_expiring",
        severity: "critical",
        title: "Consent expires today",
        message: "ABDM consent needs provider review.",
        patient_id: "00000000-0000-4000-8000-000000000004",
        is_resolved: false,
        created_at: "2026-04-11T07:30:00Z",
      },
    ]);
    const tasksChain = makeResolvedChain([
      {
        id: "task-urgent",
        priority: "urgent",
        title: "Review abnormal vitals",
        description: "Patient deterioration signal",
        due_at: "2026-04-11T08:00:00Z",
        created_at: "2026-04-11T07:45:00Z",
      },
    ]);
    const from = vi.fn().mockImplementation((table: string) => {
      if (table === "compliance_alerts") return complianceChain;
      if (table === "tasks") return tasksChain;
      throw new Error(`Unexpected table: ${table}`);
    });
    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({ from } as any);

    const result = await fetchTenantProviderAlerts({
      tenantId: TENANT_ID,
      profileId: PROVIDER_ID,
      role: "provider",
      input: { limit: 10, offset: 0 },
    });

    expect(complianceChain.eq).toHaveBeenCalledWith("tenant_id", TENANT_ID);
    expect(complianceChain.eq).toHaveBeenCalledWith("is_resolved", false);
    expect(tasksChain.eq).toHaveBeenCalledWith("tenant_id", TENANT_ID);
    expect(tasksChain.eq).toHaveBeenCalledWith("assigned_to", PROVIDER_ID);
    expect(result.data).toEqual([
      expect.objectContaining({
        id: "task-task-urgent",
        type: "urgent_task",
        severity: "urgent",
        entityType: "task",
      }),
      expect.objectContaining({
        id: "compliance-alert-001",
        type: "consent_expiring",
        severity: "urgent",
        entityType: "patient",
      }),
    ]);
    expect(result.total).toBe(2);
  });
});

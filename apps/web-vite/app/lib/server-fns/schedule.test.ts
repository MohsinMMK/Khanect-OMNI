/**
 * Tests for schedule server functions.
 *
 * These tests verify:
 * - Missing tenant context causes rejection (tenant-safety)
 * - Tenant-scoped queries only return data for the correct tenant
 * - setScheduleEventStatus mutation is guarded by tenant context
 */

import { describe, it, expect, vi, beforeEach } from "vite-plus/test";

// --- mocks ---------------------------------------------------------------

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
  SCHEDULE_ROW_CAP,
  fetchTenantScheduleWindow,
  fetchTenantScheduleFormOptions,
  setTenantScheduleEventStatus,
} from "../server/schedule-data";

// -------------------------------------------------------------------------

const VALID_TENANT_ID = "00000000-0000-0000-0000-000000000002";
const VALID_EVENT_ID = "00000000-0000-0000-0000-000000000003";

function makeScheduleMock(
  overrides: {
    appointmentRows?: Array<{
      id: string;
      patient_id: string;
      provider_id: string;
      scheduled_at: string;
      duration_minutes: number;
      status: string;
      reason: string | null;
      notes: string | null;
      patient: null;
    }>;
    updateResult?: { error: Error | null };
    queryError?: boolean;
  } = {},
) {
  const rows = overrides.appointmentRows ?? [
    {
      id: VALID_EVENT_ID,
      patient_id: "00000000-0000-0000-0000-000000000004",
      provider_id: "00000000-0000-0000-0000-000000000005",
      scheduled_at: new Date().toISOString(),
      duration_minutes: 30,
      status: "scheduled",
      reason: "Checkup",
      notes: null,
      patient: null,
    },
  ];

  const selectChain = {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    gte: vi.fn().mockReturnThis(),
    lt: vi.fn().mockReturnThis(),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockResolvedValue({
      data: overrides.queryError ? null : rows,
      error: overrides.queryError ? new Error("DB error") : null,
    }),
  };

  const updateChain = {
    update: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    select: vi.fn().mockResolvedValue(overrides.updateResult ?? { error: null }),
  };

  const from = vi.fn().mockImplementation((table: string) => {
    if (table === "appointments") {
      // Distinguish select vs update calls by checking the call index
      return selectChain;
    }
    return selectChain;
  });

  // Override from to return update chain for mutation calls
  const fromWithMutation = vi.fn().mockImplementation((table: string) => {
    if (table === "appointments_update") return updateChain;
    return selectChain;
  });

  return { from, fromWithMutation, selectChain, updateChain };
}

describe("fetchTenantScheduleWindow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when tenantId is missing", async () => {
    await expect(
      fetchTenantScheduleWindow({
        tenantId: "",
        profileId: "00000000-0000-0000-0000-000000000001",
        role: "admin",
        input: {
          from: "2026-03-01T00:00:00Z",
          to: "2026-03-08T00:00:00Z",
        },
      }),
    ).rejects.toThrow();
  });

  it("returns schedule events scoped to the given tenantId", async () => {
    const mock = makeScheduleMock();
    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await fetchTenantScheduleWindow({
      tenantId: VALID_TENANT_ID,
      profileId: "00000000-0000-0000-0000-000000000001",
      role: "admin",
      input: {
        from: "2026-03-01T00:00:00Z",
        to: "2026-03-08T00:00:00Z",
      },
    });

    expect(result).toHaveProperty("events");
    expect(Array.isArray(result.events)).toBe(true);
    // Verify the tenant eq filter was applied
    expect(mock.from).toHaveBeenCalledWith("appointments");
    const eqCalls = mock.selectChain.eq.mock.calls;
    const tenantEqCall = eqCalls.find((call: unknown[]) => call[0] === "tenant_id");
    expect(tenantEqCall).toBeDefined();
    expect(tenantEqCall![1]).toBe(VALID_TENANT_ID);
  });

  it("filters admin schedule events by provider, patient, and status input", async () => {
    const appointmentRows = [
      {
        id: "00000000-0000-0000-0000-000000000101",
        patient_id: "00000000-0000-0000-0000-000000000201",
        provider_id: "00000000-0000-0000-0000-000000000301",
        scheduled_at: "2026-03-02T09:00:00Z",
        duration_minutes: 30,
        status: "confirmed",
        reason: "Cardiology review",
        notes: null,
        patient: null,
      },
      {
        id: "00000000-0000-0000-0000-000000000102",
        patient_id: "00000000-0000-0000-0000-000000000202",
        provider_id: "00000000-0000-0000-0000-000000000302",
        scheduled_at: "2026-03-02T10:00:00Z",
        duration_minutes: 30,
        status: "scheduled",
        reason: "General review",
        notes: null,
        patient: null,
      },
    ];
    const taskRows = [
      {
        id: "00000000-0000-0000-0000-000000000103",
        assigned_to: "00000000-0000-0000-0000-000000000301",
        title: "Review discharge note",
        description: null,
        status: "pending",
        priority: "medium",
        due_at: "2026-03-02T11:00:00Z",
        created_at: "2026-03-01T11:00:00Z",
      },
    ];

    const from = vi.fn().mockImplementation((table: string) => {
      const rows = table === "tasks" ? taskRows : appointmentRows;
      return {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        gte: vi.fn().mockReturnThis(),
        lt: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue({ data: rows, error: null }),
      };
    });
    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({ from } as unknown as Awaited<
      ReturnType<typeof createRequestSupabaseServerClient>
    >);

    const result = await fetchTenantScheduleWindow({
      tenantId: VALID_TENANT_ID,
      profileId: "00000000-0000-0000-0000-000000000999",
      role: "admin",
      input: {
        from: "2026-03-01T00:00:00Z",
        to: "2026-03-08T00:00:00Z",
        providerId: "00000000-0000-0000-0000-000000000301",
        patientId: "00000000-0000-0000-0000-000000000201",
        status: ["confirmed"],
      },
    });

    expect(result.events).toHaveLength(1);
    expect(result.events[0]).toMatchObject({
      id: "00000000-0000-0000-0000-000000000101",
      kind: "appointment",
      providerId: "00000000-0000-0000-0000-000000000301",
      patientId: "00000000-0000-0000-0000-000000000201",
      status: "confirmed",
    });
  });

  it("normalizes assigned task rows into non-appointment schedule events", async () => {
    const from = vi.fn().mockImplementation((table: string) => ({
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      gte: vi.fn().mockReturnThis(),
      lt: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockResolvedValue({
        data:
          table === "tasks"
            ? [
                {
                  id: "00000000-0000-0000-0000-000000000104",
                  assigned_to: "00000000-0000-0000-0000-000000000301",
                  title: "Review lab result",
                  description: "HbA1c pending",
                  status: "in_progress",
                  priority: "high",
                  due_at: "2026-03-02T11:00:00Z",
                  created_at: "2026-03-01T11:00:00Z",
                },
              ]
            : [],
        error: null,
      }),
    }));
    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({ from } as unknown as Awaited<
      ReturnType<typeof createRequestSupabaseServerClient>
    >);

    const result = await fetchTenantScheduleWindow({
      tenantId: VALID_TENANT_ID,
      profileId: "00000000-0000-0000-0000-000000000301",
      role: "provider",
      input: {
        from: "2026-03-01T00:00:00Z",
        to: "2026-03-08T00:00:00Z",
      },
    });

    expect(result.events).toHaveLength(1);
    expect(result.events[0]).toMatchObject({
      id: "00000000-0000-0000-0000-000000000104",
      kind: "task",
      providerId: "00000000-0000-0000-0000-000000000301",
      status: "confirmed",
      reason: "Review lab result",
    });
  });
});

describe("fetchTenantScheduleWindow truncation and window bounds", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  const WINDOW = { from: "2026-11-11T18:30:00.000Z", to: "2026-11-12T18:30:00.000Z" };

  function appointmentRow(i: number) {
    const minutes = String(i % 60).padStart(2, "0");
    return {
      id: `appt-${String(i).padStart(4, "0")}`,
      patient_id: "00000000-0000-0000-0000-000000000201",
      provider_id: "00000000-0000-0000-0000-000000000301",
      scheduled_at: `2026-11-12T0${Math.floor(i / 60) % 10}:${minutes}:00.000Z`,
      duration_minutes: 30,
      status: "scheduled",
      reason: "Review",
      notes: null,
      patient: null,
    };
  }

  function mockTables(appointments: unknown[], tasks: unknown[] = []) {
    const chains: Record<string, Record<string, ReturnType<typeof vi.fn>>> = {};
    const from = vi.fn().mockImplementation((table: string) => {
      const rows = table === "tasks" ? tasks : appointments;
      const chain = {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        gte: vi.fn().mockReturnThis(),
        lt: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        // Honour the requested limit, as PostgREST does.
        limit: vi.fn().mockImplementation(async (n: number) => ({ data: rows.slice(0, n), error: null })),
      };
      chains[table] = chain;
      return chain;
    });
    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({ from } as unknown as Awaited<
      ReturnType<typeof createRequestSupabaseServerClient>
    >);
    return chains;
  }

  const fetchAsAdmin = (input: Record<string, unknown> = {}) =>
    fetchTenantScheduleWindow({
      tenantId: VALID_TENANT_ID,
      profileId: "00000000-0000-0000-0000-000000000999",
      role: "admin",
      input: { ...WINDOW, ...input },
    });

  it("is not truncated when every row fits", async () => {
    mockTables([appointmentRow(1), appointmentRow(2)]);
    const result = await fetchAsAdmin({ limit: 200 });
    expect(result.events).toHaveLength(2);
    expect(result.truncated).toBe(false);
  });

  it("is not truncated at exactly the row cap", async () => {
    mockTables(Array.from({ length: SCHEDULE_ROW_CAP }, (_, i) => appointmentRow(i)));
    const result = await fetchAsAdmin({ limit: SCHEDULE_ROW_CAP });
    expect(result.events).toHaveLength(SCHEDULE_ROW_CAP);
    expect(result.truncated).toBe(false);
  });

  it("asks each table for one row past the cap and flags a capped appointments table", async () => {
    const chains = mockTables(Array.from({ length: SCHEDULE_ROW_CAP + 5 }, (_, i) => appointmentRow(i)));
    const result = await fetchAsAdmin({ limit: 1000 });
    expect(chains.appointments.limit).toHaveBeenCalledWith(SCHEDULE_ROW_CAP + 1);
    expect(chains.tasks.limit).toHaveBeenCalledWith(SCHEDULE_ROW_CAP + 1);
    // The probe row is dropped: never more than the cap per table.
    expect(result.events).toHaveLength(SCHEDULE_ROW_CAP);
    expect(result.truncated).toBe(true);
  });

  it("flags a capped tasks table", async () => {
    const tasks = Array.from({ length: SCHEDULE_ROW_CAP + 1 }, (_, i) => ({
      id: `task-${i}`,
      assigned_to: "00000000-0000-0000-0000-000000000301",
      title: "Task",
      description: null,
      status: "pending",
      priority: "low",
      due_at: "2026-11-12T05:00:00.000Z",
      created_at: "2026-11-01T05:00:00.000Z",
    }));
    mockTables([], tasks);
    const result = await fetchAsAdmin({ limit: 1000 });
    expect(result.events).toHaveLength(SCHEDULE_ROW_CAP);
    expect(result.truncated).toBe(true);
  });

  it("flags a page cut by the requested limit", async () => {
    mockTables(Array.from({ length: 5 }, (_, i) => appointmentRow(i)));
    const result = await fetchAsAdmin({ limit: 3 });
    expect(result.events).toHaveLength(3);
    expect(result.truncated).toBe(true);
  });

  it("queries the exact window the client sent, not the server's local midnight", async () => {
    const chains = mockTables([]);
    await fetchAsAdmin();
    expect(chains.appointments.gte).toHaveBeenCalledWith("scheduled_at", WINDOW.from);
    expect(chains.appointments.lt).toHaveBeenCalledWith("scheduled_at", WINDOW.to);
    expect(chains.tasks.gte).toHaveBeenCalledWith("due_at", WINDOW.from);
    expect(chains.tasks.lt).toHaveBeenCalledWith("due_at", WINDOW.to);
  });
});

describe("fetchTenantScheduleFormOptions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when tenantId is missing", async () => {
    await expect(fetchTenantScheduleFormOptions("")).rejects.toThrow();
  });

  it("returns patients and providers for the given tenant", async () => {
    const patientRows = [
      { id: "00000000-0000-0000-0000-000000000010", first_name: "Alice", last_name: "Smith" },
    ];
    const providerRows = [
      {
        id: "00000000-0000-0000-0000-000000000011",
        first_name: "Dr",
        last_name: "Jones",
        role_override: "provider",
        role: [{ name: "provider" }],
      },
    ];

    let callIndex = 0;
    const from = vi.fn().mockImplementation(() => {
      const rows = callIndex++ === 0 ? patientRows : providerRows;
      return {
        select: vi.fn().mockReturnThis(),
        eq: vi.fn().mockReturnThis(),
        order: vi.fn().mockReturnThis(),
        limit: vi.fn().mockResolvedValue({ data: rows, error: null }),
      };
    });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({ from } as unknown as Awaited<
      ReturnType<typeof createRequestSupabaseServerClient>
    >);

    const result = await fetchTenantScheduleFormOptions(VALID_TENANT_ID);

    expect(result).toHaveProperty("patients");
    expect(result).toHaveProperty("providers");
    expect(Array.isArray(result.patients)).toBe(true);
    expect(Array.isArray(result.providers)).toBe(true);
  });
});

describe("setTenantScheduleEventStatus", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("throws when tenantId is missing", async () => {
    await expect(
      setTenantScheduleEventStatus({
        tenantId: "",
        id: VALID_EVENT_ID,
        status: "confirmed",
      }),
    ).rejects.toThrow();
  });

  it("throws when eventId is missing", async () => {
    await expect(
      setTenantScheduleEventStatus({
        tenantId: VALID_TENANT_ID,
        id: "",
        status: "confirmed",
      }),
    ).rejects.toThrow();
  });

  it("calls update with tenant_id filter for the specified event", async () => {
    const updateFn = vi.fn().mockReturnThis();
    const eqFn = vi.fn().mockReturnThis();
    const selectFn = vi.fn().mockResolvedValue({ error: null });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: vi.fn().mockReturnValue({
        update: updateFn,
        eq: eqFn,
        select: selectFn,
      }),
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    await setTenantScheduleEventStatus({
      tenantId: VALID_TENANT_ID,
      id: VALID_EVENT_ID,
      status: "confirmed",
    });

    // Should have applied tenant_id filter
    const eqCalls = eqFn.mock.calls;
    const tenantEqCall = eqCalls.find((call: unknown[]) => call[0] === "tenant_id");
    expect(tenantEqCall).toBeDefined();
    expect(tenantEqCall![1]).toBe(VALID_TENANT_ID);
  });

  it("adds provider ownership filter for provider status mutations", async () => {
    const updateFn = vi.fn().mockReturnThis();
    const eqFn = vi.fn().mockReturnThis();
    const selectFn = vi.fn().mockResolvedValue({ error: null });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: vi.fn().mockReturnValue({
        update: updateFn,
        eq: eqFn,
        select: selectFn,
      }),
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    await setTenantScheduleEventStatus({
      tenantId: VALID_TENANT_ID,
      profileId: "00000000-0000-0000-0000-000000000301",
      role: "provider",
      id: VALID_EVENT_ID,
      status: "confirmed",
    });

    expect(eqFn.mock.calls).toContainEqual(["provider_id", "00000000-0000-0000-0000-000000000301"]);
  });
});

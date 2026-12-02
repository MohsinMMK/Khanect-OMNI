/**
 * Tests for the web-vite runtime adapter.
 *
 * Verifies that the `createWebRuntime` adapter delegates to the correct
 * TanStack Start server functions without importing any surface runtime
 * dependencies (i.e., no real Supabase client or database calls).
 *
 * All server functions are mocked at the module level so the adapter
 * contract is tested in isolation.
 */

import { describe, expect, it, vi, beforeEach } from "vite-plus/test";

// ---------------------------------------------------------------------------
// Module mocks — must be declared before the module under test is imported
// ---------------------------------------------------------------------------

vi.mock("../server-fns/schedule", () => ({
  listScheduleWindowServerFn: vi.fn(),
  listScheduleFormOptionsServerFn: vi.fn(),
  setScheduleEventStatusServerFn: vi.fn(),
}));

vi.mock("../server-fns/tasks", () => ({
  listTasksServerFn: vi.fn(),
}));

vi.mock("../server-fns/alerts", () => ({
  listAlertsServerFn: vi.fn(),
}));

vi.mock("../server-fns/ai", () => ({
  queryAiServerFn: vi.fn(),
}));

vi.mock("../auth/browser-session", () => ({
  getBrowserTenantSession: vi.fn(),
}));

vi.resetModules();

import {
  listScheduleWindowServerFn,
  listScheduleFormOptionsServerFn,
  setScheduleEventStatusServerFn,
} from "../server-fns/schedule";
import { listTasksServerFn } from "../server-fns/tasks";
import { listAlertsServerFn } from "../server-fns/alerts";
import { queryAiServerFn } from "../server-fns/ai";
import { getBrowserTenantSession } from "../auth/browser-session";
import { createWebRuntime } from "./runtime";

// ---------------------------------------------------------------------------
// Shared fixtures
// ---------------------------------------------------------------------------

const TENANT_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const USER_ID = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const PROVIDER_ID = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";

const mockTenantSession = {
  tenantId: TENANT_ID,
  userId: USER_ID,
  tenant: { id: TENANT_ID, name: "Hyderabad General", slug: "hyderabad-general" },
  profile: { id: USER_ID, fullName: "Dr Rao", role: "provider", isSuperAdmin: false },
};

const TODAY_INPUT = {
  from: "2026-03-26T00:00:00Z",
  to: "2026-03-26T23:59:59Z",
};

// ---------------------------------------------------------------------------
// createWebRuntime — tenant adapter
// ---------------------------------------------------------------------------

describe("createWebRuntime — tenant.getSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates to getBrowserTenantSession", async () => {
    vi.mocked(getBrowserTenantSession).mockResolvedValue(mockTenantSession as any);

    const runtime = createWebRuntime();
    const result = await runtime.tenant.getSession();

    expect(getBrowserTenantSession).toHaveBeenCalledTimes(1);
    expect(result).toEqual(mockTenantSession);
  });

  it("returns null when getBrowserTenantSession returns null", async () => {
    vi.mocked(getBrowserTenantSession).mockResolvedValue(null);

    const runtime = createWebRuntime();
    const result = await runtime.tenant.getSession();

    expect(result).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// createWebRuntime — schedule adapter
// ---------------------------------------------------------------------------

describe("createWebRuntime — schedule.listWindow", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates to listScheduleWindowServerFn with { data: input }", async () => {
    const serverResult = {
      events: [
        {
          id: "evt-001",
          providerId: PROVIDER_ID,
          patientId: USER_ID,
          scheduledAt: "2026-03-26T09:00:00Z",
          durationMinutes: 30,
          status: "scheduled",
          reason: "Consultation",
          notes: null,
          // Server-local fields that should be dropped by the adapter
          patientName: "Patient X",
          startTime: "09:00",
          endTime: "09:30",
          dayIndex: 0,
        },
      ],
      warning: null,
    };
    vi.mocked(listScheduleWindowServerFn).mockResolvedValue(serverResult as any);

    const runtime = createWebRuntime();
    const result = await runtime.schedule.listWindow(TODAY_INPUT);

    expect(listScheduleWindowServerFn).toHaveBeenCalledWith({ data: TODAY_INPUT });
    expect(result.events).toHaveLength(1);
    expect(result.events[0].id).toBe("evt-001");
    expect(result.events[0].status).toBe("scheduled");
    // Server-local fields must not appear on the mapped event
    expect(result.events[0]).not.toHaveProperty("patientName");
    expect(result.events[0]).not.toHaveProperty("startTime");
  });

  it("returns empty events array when server returns empty list", async () => {
    vi.mocked(listScheduleWindowServerFn).mockResolvedValue({
      events: [],
      warning: "No appointments found",
    } as any);

    const runtime = createWebRuntime();
    const result = await runtime.schedule.listWindow(TODAY_INPUT);

    expect(result.events).toHaveLength(0);
    expect(result.warning).toBe("No appointments found");
  });

  it.each([true, false])("passes the server's truncated flag (%s) through", async (truncated) => {
    vi.mocked(listScheduleWindowServerFn).mockResolvedValue({
      events: [],
      warning: null,
      truncated,
    } as any);

    const result = await createWebRuntime().schedule.listWindow(TODAY_INPUT);

    expect(result.truncated).toBe(truncated);
  });
});

describe("createWebRuntime — schedule.listFormOptions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates to listScheduleFormOptionsServerFn (ignores tenantId param)", async () => {
    const serverResult = {
      patients: [{ id: USER_ID, name: "Patient A" }],
      providers: [{ id: PROVIDER_ID, name: "Dr Rao" }],
      warning: null,
    };
    vi.mocked(listScheduleFormOptionsServerFn).mockResolvedValue(serverResult as any);

    const runtime = createWebRuntime();
    // tenantId is passed for cache-key purposes but not forwarded to the server fn
    const result = await runtime.schedule.listFormOptions(TENANT_ID);

    expect(listScheduleFormOptionsServerFn).toHaveBeenCalledTimes(1);
    expect(result.patients).toHaveLength(1);
    expect(result.providers).toHaveLength(1);
  });
});

describe("createWebRuntime — schedule.setStatus", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates to setScheduleEventStatusServerFn with { data: input }", async () => {
    vi.mocked(setScheduleEventStatusServerFn).mockResolvedValue({ success: true } as any);

    const input = { id: "evt-001", status: "confirmed" as const };
    const runtime = createWebRuntime();
    const result = await runtime.schedule.setStatus(input);

    expect(setScheduleEventStatusServerFn).toHaveBeenCalledWith({ data: input });
    // Adapter echoes back a minimal reconciled event
    expect(result.id).toBe("evt-001");
    expect(result.status).toBe("confirmed");
  });
});

// ---------------------------------------------------------------------------
// createWebRuntime — ai adapter
// ---------------------------------------------------------------------------

describe("createWebRuntime — ai.query", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates to queryAiServerFn with { data: input }", async () => {
    const mockResponse = {
      content: "AI Response",
      session_id: "sess-001",
      model: "gpt-4o",
      safety_checks_passed: true,
      processing_time_ms: 100,
      created_at: new Date().toISOString(),
    };
    vi.mocked(queryAiServerFn).mockResolvedValue(mockResponse as any);

    const input = { query: "Hello" };
    const runtime = createWebRuntime();
    const result = await runtime.ai.query(input);

    expect(queryAiServerFn).toHaveBeenCalledWith({ data: input });
    expect(result.content).toBe("AI Response");
    expect(result.session_id).toBe("sess-001");
  });
});

// ---------------------------------------------------------------------------
// createWebRuntime — provider workbench adapters
// ---------------------------------------------------------------------------

describe("createWebRuntime — tasks.list", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates to listTasksServerFn with { data: input }", async () => {
    const input = { status: "pending" as const, limit: 5, offset: 0 };
    vi.mocked(listTasksServerFn).mockResolvedValue({
      data: [],
      total: 0,
      offset: 0,
      limit: 5,
    } as any);

    const runtime = createWebRuntime();
    const result = await runtime.tasks.list(input);

    expect(listTasksServerFn).toHaveBeenCalledWith({ data: input });
    expect(result.limit).toBe(5);
  });
});

describe("createWebRuntime — alerts.list", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("delegates to listAlertsServerFn with { data: input }", async () => {
    const input = { severity: "urgent" as const, limit: 5, offset: 0 };
    vi.mocked(listAlertsServerFn).mockResolvedValue([] as any);

    const runtime = createWebRuntime();
    const result = await runtime.alerts.list(input);

    expect(listAlertsServerFn).toHaveBeenCalledWith({ data: input });
    expect(result.total).toBe(0);
  });
});

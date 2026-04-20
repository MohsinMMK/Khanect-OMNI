/* eslint-disable unicorn/no-thenable */

import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("../supabase/request.server", () => ({
  createRequestSupabaseServerClient: vi.fn(),
}));

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { fetchTenantDashboardStats } from "./statistics-data";

type QueryResponse = {
  data?: unknown[] | null;
  error?: Error | null;
  count?: number | null;
};

function makeQueryChain(response: QueryResponse, calls: string[]) {
  const chain: Record<string, unknown> = {};
  const methods = ["select", "eq", "gte", "lt", "in", "order", "limit", "range", "ilike"];

  for (const method of methods) {
    chain[method] = vi.fn((...args: unknown[]) => {
      calls.push(`${method}:${JSON.stringify(args)}`);
      return chain;
    });
  }

  chain.then = (resolve: (value: QueryResponse) => void) => Promise.resolve(response).then(resolve);
  chain.catch = (reject: (reason?: unknown) => void) => Promise.resolve(response).catch(reject);
  chain.finally = (onfinally: () => void) => Promise.resolve(response).finally(onfinally);

  return chain;
}

function makeSupabaseMock(responses: Record<string, QueryResponse[]>) {
  const callsByTable = new Map<string, string[]>();
  const from = vi.fn((table: string) => {
    const calls: string[] = [];
    callsByTable.set(`${table}:${callsByTable.size}`, calls);
    const responseList = responses[table] ?? [{}];
    const response = responseList.shift() ?? {};
    return makeQueryChain(response, calls);
  });

  return { from, callsByTable };
}

const TENANT_ID = "00000000-0000-0000-0000-000000000101";

describe("fetchTenantDashboardStats", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the reporting sections and keeps queries tenant-scoped", async () => {
    const today = new Date();
    const todayIso = today.toISOString();
    const yesterdayIso = new Date(today.getTime() - 86_400_000).toISOString();
    const nextIso = new Date(today.getTime() + 86_400_000).toISOString();

    const mock = makeSupabaseMock({
      profiles: [
        {
          data: [
            { id: "a", role: "admin", role_override: null, is_super_admin: false },
            { id: "b", role: "provider", role_override: null, is_super_admin: false },
            { id: "c", role: "staff", role_override: "facilities", is_super_admin: false },
            { id: "d", role: "staff", role_override: "fulfillment", is_super_admin: false },
          ],
        },
      ],
      patients: [{ count: 12 }],
      beds: [{ count: 9 }],
      alerts: [{ count: 2 }],
      fulfillment_queue: [{ count: 4 }],
      fulfillment_alerts: [{ count: 1 }],
      appointments: [
        {
          data: [
            {
              id: "appt-1",
              department_id: "dep-1",
              patient_id: "p-1",
              scheduled_at: todayIso,
              status: "scheduled",
            },
            {
              id: "appt-2",
              department_id: "dep-1",
              patient_id: "p-2",
              scheduled_at: yesterdayIso,
              status: "confirmed",
            },
            {
              id: "appt-3",
              department_id: "dep-2",
              patient_id: "p-3",
              scheduled_at: nextIso,
              status: "completed",
            },
          ],
        },
      ],
      tasks: [
        {
          data: [
            {
              id: "task-1",
              status: "pending",
              priority: "high",
              assigned_to: "a",
              due_at: todayIso,
              created_at: todayIso,
            },
            {
              id: "task-2",
              status: "in_progress",
              priority: "urgent",
              assigned_to: "b",
              due_at: yesterdayIso,
              created_at: yesterdayIso,
            },
            {
              id: "task-3",
              status: "completed",
              priority: "low",
              assigned_to: "c",
              due_at: nextIso,
              created_at: nextIso,
            },
          ],
        },
      ],
      invoices: [
        {
          data: [
            { amount: 1200, status: "paid", created_at: todayIso },
            { amount: 600, status: "sent", created_at: todayIso },
            { amount: 300, status: "overdue", created_at: yesterdayIso },
            { amount: 150, status: "partial", created_at: nextIso },
          ],
        },
      ],
      compliance_items: [
        {
          data: [
            {
              id: "comp-1",
              category: "DPDP",
              title: "Consent review",
              description: null,
              status: "compliant",
              last_checked: todayIso,
              due_date: nextIso,
            },
            {
              id: "comp-2",
              category: "ABDM",
              title: "Linkage review",
              description: null,
              status: "non_compliant",
              last_checked: yesterdayIso,
              due_date: yesterdayIso,
            },
            {
              id: "comp-3",
              category: "Audit",
              title: "Access log check",
              description: null,
              status: "pending_review",
              last_checked: yesterdayIso,
              due_date: nextIso,
            },
          ],
        },
      ],
      departments: [
        {
          data: [
            { id: "dep-1", name: "Emergency", code: "ER", description: null },
            { id: "dep-2", name: "Radiology", code: "RAD", description: null },
          ],
        },
      ],
      staff: [
        {
          data: [
            { id: "s-1", department_id: "dep-1" },
            { id: "s-2", department_id: "dep-1" },
            { id: "s-3", department_id: "dep-2" },
          ],
        },
      ],
    });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await fetchTenantDashboardStats({
      tenantId: TENANT_ID,
      userId: "user-1",
      role: "admin",
    });

    expect(result.warning).toBeNull();
    expect(result.overview.patientCount).toBe(12);
    expect(result.overview.staffCount).toBe(4);
    expect(result.overview.appointmentsTodayCount).toBe(1);
    expect(result.overview.revenueThisMonth).toBe(1200);
    expect(result.overview.openTaskCount).toBe(2);
    expect(result.overview.alertCount).toBe(3);
    expect(result.overview.fulfillmentQueueCount).toBe(4);
    expect(result.overview.occupancyCount).toBe(9);

    expect(result.personas).toHaveLength(4);
    expect(result.personas.find((item) => item.key === "admin")?.members).toBe(1);
    expect(result.personas.find((item) => item.key === "provider")?.members).toBe(1);
    expect(result.personas.find((item) => item.key === "facilities")?.members).toBe(1);
    expect(result.personas.find((item) => item.key === "fulfillment")?.members).toBe(1);

    expect(result.departments).toHaveLength(2);
    expect(result.departments.find((item) => item.id === "dep-1")?.staffCount).toBe(2);
    expect(result.departments.find((item) => item.id === "dep-1")?.appointmentCount).toBe(2);
    expect(result.departments.find((item) => item.id === "dep-1")?.revenue).toBeNull();
    expect(result.departments.find((item) => item.id === "dep-1")?.complianceRisk).toBeNull();

    expect(result.financial.paidRevenue).toBe(1200);
    expect(result.financial.pendingRevenue).toBe(750);
    expect(result.financial.overdueRevenue).toBe(300);
    expect(result.financial.overdueInvoiceCount).toBe(1);

    expect(result.compliance.total).toBe(3);
    expect(result.compliance.compliant).toBe(1);
    expect(result.compliance.nonCompliant).toBe(1);
    expect(result.compliance.pending).toBe(1);
    expect(result.compliance.dueSoon).toBe(2);
    expect(result.compliance.items).toHaveLength(3);

    expect(result.trends.appointments.length).toBeGreaterThan(0);
    expect(result.trends.revenue.length).toBeGreaterThan(0);
    expect(result.trends.tasks.length).toBeGreaterThan(0);

    expect(mock.from).toHaveBeenCalled();
    expect(mock.from.mock.calls.map((call) => call[0])).toEqual(
      expect.arrayContaining([
        "profiles",
        "patients",
        "appointments",
        "tasks",
        "invoices",
        "compliance_items",
        "departments",
        "staff",
        "alerts",
        "fulfillment_queue",
        "fulfillment_alerts",
        "beds",
      ]),
    );
  });

  it("returns a warning while preserving partial reporting data when a query fails", async () => {
    const mock = makeSupabaseMock({
      profiles: [
        { data: [{ id: "a", role: "admin", role_override: null, is_super_admin: false }] },
      ],
      patients: [{ count: 5 }],
      appointments: [{ data: [] }],
      tasks: [{ data: [] }],
      invoices: [{ data: [] }],
      compliance_items: [{ error: new Error("compliance down") }],
      departments: [{ data: [] }],
      staff: [{ data: [] }],
      alerts: [{ count: 0 }],
      fulfillment_queue: [{ count: 0 }],
      fulfillment_alerts: [{ count: 0 }],
      beds: [{ count: 0 }],
    });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await fetchTenantDashboardStats({
      tenantId: TENANT_ID,
      userId: "user-1",
      role: "admin",
    });

    expect(result.warning).toContain("compliance");
    expect(result.overview.patientCount).toBe(5);
    expect(result.compliance.total).toBe(0);
    expect(result.personas).toHaveLength(4);
  });
});

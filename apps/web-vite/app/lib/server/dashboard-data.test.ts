import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

vi.mock("../supabase/server", () => ({
  createSupabaseServiceClient: vi.fn(),
}));

vi.resetModules();

import { createSupabaseServiceClient } from "../supabase/server";
import {
  DASHBOARD_LAYOUT_AUTH_ERROR,
  DASHBOARD_LAYOUT_FETCH_ERROR,
  DASHBOARD_LAYOUT_SAVE_ERROR,
  dashboardLayoutKey,
  fetchDashboardLayout,
  parsePersistedLayoutValue,
  upsertDashboardLayout,
} from "./dashboard-data";
import type { DashboardLayoutValue } from "@khanect/data-layer";

type QueryResponse = {
  data?: { key: string; value?: unknown; tenant_id?: string | null } | null;
  error?: { code?: string; message: string } | null;
};

function makeQueryChain(response: QueryResponse, calls: string[]) {
  const chain: Record<string, unknown> = {};
  const methods = [
    "select",
    "eq",
    "is",
    "single",
    "maybeSingle",
    "upsert",
    "update",
    "insert",
    "from",
  ];

  for (const method of methods) {
    chain[method] = vi.fn((...args: unknown[]) => {
      calls.push(`${method}:${JSON.stringify(args)}`);
      if (
        method === "maybeSingle" ||
        method === "single" ||
        method === "upsert" ||
        method === "insert"
      ) {
        return Promise.resolve(response);
      }
      return chain;
    });
  }

  // update/eq/select chains resolve when awaited without terminal maybeSingle
  // eslint-disable-next-line unicorn/no-thenable
  chain.then = (resolve: (value: QueryResponse) => void) => Promise.resolve(response).then(resolve);
  // eslint-disable-next-line unicorn/no-thenable
  chain.catch = (reject: (reason?: unknown) => void) => Promise.resolve(response).catch(reject);

  return chain;
}

function makeSupabaseMock(responses: QueryResponse[]) {
  const calls: string[] = [];
  const from = vi.fn(() => {
    const response = responses.shift() ?? { data: null, error: null };
    return makeQueryChain(response, calls);
  });

  return { from, calls };
}

const USER_ID = "user-123";
const TENANT_ID = "tenant-aaa";
const OTHER_TENANT = "tenant-bbb";
const LAYOUT_VALUE: DashboardLayoutValue = {
  version: 4,
  layouts: {
    lg: [
      { i: "patient-count", x: 0, y: 0, w: 1, h: 1 },
      { i: "department-occupancy", x: 0, y: 1, w: 1, h: 4 },
    ],
  },
  visibleWidgets: ["patient-count", "department-occupancy"],
};

const SOURCE_PATH = join(dirname(fileURLToPath(import.meta.url)), "dashboard-data.ts");

describe("parsePersistedLayoutValue", () => {
  it("accepts valid layout values", () => {
    expect(parsePersistedLayoutValue(LAYOUT_VALUE)).toEqual(LAYOUT_VALUE);
  });

  it("rejects malformed stored JSON with safe load failure", () => {
    expect(() => parsePersistedLayoutValue({ not: "a layout" })).toThrow(
      DASHBOARD_LAYOUT_FETCH_ERROR,
    );
    expect(() => parsePersistedLayoutValue(null)).toThrow(DASHBOARD_LAYOUT_FETCH_ERROR);
    expect(() => parsePersistedLayoutValue("string")).toThrow(DASHBOARD_LAYOUT_FETCH_ERROR);
  });
});

describe("fetchDashboardLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("requires userId and tenantId", async () => {
    await expect(fetchDashboardLayout({ userId: "", tenantId: TENANT_ID })).rejects.toThrow(
      "userId is required",
    );
    await expect(fetchDashboardLayout({ userId: USER_ID, tenantId: "" })).rejects.toThrow(
      "tenantId is required",
    );
  });

  it("applies exact key and tenant_id filter on normal fetch", async () => {
    const mock = makeSupabaseMock([
      {
        data: {
          key: dashboardLayoutKey(USER_ID),
          value: LAYOUT_VALUE,
          tenant_id: TENANT_ID,
        },
        error: null,
      },
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    const result = await fetchDashboardLayout({ userId: USER_ID, tenantId: TENANT_ID });
    expect(result).toEqual(LAYOUT_VALUE);

    const callBlob = mock.calls.join("\n");
    expect(callBlob).toContain(`eq:["key","${dashboardLayoutKey(USER_ID)}"]`);
    expect(callBlob).toContain(`eq:["tenant_id","${TENANT_ID}"]`);
  });

  it("returns null when no row exists", async () => {
    const mock = makeSupabaseMock([
      { data: null, error: null }, // tenant-scoped miss
      { data: null, error: null }, // key-only miss
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    const result = await fetchDashboardLayout({ userId: USER_ID, tenantId: TENANT_ID });
    expect(result).toBeNull();
  });

  it("adopts legacy null-tenant row via conditional update + select, preserves geometry", async () => {
    const mock = makeSupabaseMock([
      { data: null, error: null }, // tenant-scoped miss
      {
        data: {
          key: dashboardLayoutKey(USER_ID),
          value: LAYOUT_VALUE,
          tenant_id: null,
        },
        error: null,
      },
      {
        // adopt update .select().maybeSingle() returns the adopted row
        data: {
          key: dashboardLayoutKey(USER_ID),
          value: LAYOUT_VALUE,
          tenant_id: TENANT_ID,
        },
        error: null,
      },
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    const result = await fetchDashboardLayout({ userId: USER_ID, tenantId: TENANT_ID });
    expect(result).toEqual(LAYOUT_VALUE);
    expect(result?.layouts.lg).toEqual(LAYOUT_VALUE.layouts.lg);
    expect(result?.visibleWidgets).toEqual(LAYOUT_VALUE.visibleWidgets);
    expect(result?.version).toBe(4);

    const callBlob = mock.calls.join("\n");
    expect(callBlob).toContain('update:[{"tenant_id":"tenant-aaa"}]');
    expect(callBlob).toContain('is:["tenant_id",null]');
    expect(callBlob).toContain('select:["key, value, tenant_id"]');
    // Adoption must not write layout value
    expect(callBlob).not.toMatch(/update:\[\{[^}]*"value"/);
  });

  it("legacy adoption zero-row race never returns leaked pre-adoption value", async () => {
    const secretOtherLayout: DashboardLayoutValue = {
      version: 1,
      layouts: { lg: [{ i: "secret-widget", x: 9, y: 9, w: 1, h: 1 }] },
      visibleWidgets: ["secret-widget"],
    };

    const mock = makeSupabaseMock([
      { data: null, error: null }, // owned miss
      {
        data: {
          key: dashboardLayoutKey(USER_ID),
          value: secretOtherLayout,
          tenant_id: null,
        },
        error: null,
      },
      { data: null, error: null }, // adopt update matched 0 rows
      { data: null, error: null }, // re-read owned also miss (other tenant won)
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    await expect(
      fetchDashboardLayout({ userId: USER_ID, tenantId: TENANT_ID }),
    ).rejects.toThrow(DASHBOARD_LAYOUT_AUTH_ERROR);
  });

  it("legacy adoption race re-reads owned row when conditional update returns zero rows", async () => {
    const mock = makeSupabaseMock([
      { data: null, error: null }, // owned miss
      {
        data: {
          key: dashboardLayoutKey(USER_ID),
          value: LAYOUT_VALUE,
          tenant_id: null,
        },
        error: null,
      },
      { data: null, error: null }, // adopt lost race
      {
        data: {
          key: dashboardLayoutKey(USER_ID),
          value: LAYOUT_VALUE,
          tenant_id: TENANT_ID,
        },
        error: null,
      }, // re-read owned succeeds (we already own via concurrent path)
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    const result = await fetchDashboardLayout({ userId: USER_ID, tenantId: TENANT_ID });
    expect(result).toEqual(LAYOUT_VALUE);
  });

  it("never returns or exposes a cross-tenant row", async () => {
    const mock = makeSupabaseMock([
      { data: null, error: null },
      {
        data: {
          key: dashboardLayoutKey(USER_ID),
          value: LAYOUT_VALUE,
          tenant_id: OTHER_TENANT,
        },
        error: null,
      },
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    await expect(
      fetchDashboardLayout({ userId: USER_ID, tenantId: TENANT_ID }),
    ).rejects.toThrow(DASHBOARD_LAYOUT_AUTH_ERROR);
  });

  it("rejects malformed stored JSON safely on fetch", async () => {
    const mock = makeSupabaseMock([
      {
        data: {
          key: dashboardLayoutKey(USER_ID),
          value: { bogus: true },
          tenant_id: TENANT_ID,
        },
        error: null,
      },
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    await expect(
      fetchDashboardLayout({ userId: USER_ID, tenantId: TENANT_ID }),
    ).rejects.toThrow(DASHBOARD_LAYOUT_FETCH_ERROR);
  });

  it("throws safe message on unexpected error (no PG details)", async () => {
    const mock = makeSupabaseMock([
      {
        data: null,
        error: { message: 'unrecognized configuration parameter "app.current_tenant"' },
      },
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    let thrown: Error | undefined;
    try {
      await fetchDashboardLayout({ userId: USER_ID, tenantId: TENANT_ID });
    } catch (e) {
      thrown = e as Error;
    }
    expect(thrown?.message).toBe(DASHBOARD_LAYOUT_FETCH_ERROR);
    expect(thrown?.message).not.toContain("app.current_tenant");
    expect(thrown?.message).not.toContain("unrecognized");
  });
});

describe("upsertDashboardLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("conditional owned update path (key + tenant_id)", async () => {
    const mock = makeSupabaseMock([
      {
        data: { key: dashboardLayoutKey(USER_ID), tenant_id: TENANT_ID },
        error: null,
      },
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    const result = await upsertDashboardLayout({
      userId: USER_ID,
      tenantId: TENANT_ID,
      value: LAYOUT_VALUE,
    });
    expect(result).toEqual({ success: true });

    const callBlob = mock.calls.join("\n");
    expect(callBlob).toContain("update:");
    expect(callBlob).toContain(`eq:["key","${dashboardLayoutKey(USER_ID)}"]`);
    expect(callBlob).toContain(`eq:["tenant_id","${TENANT_ID}"]`);
    expect(callBlob).not.toContain("insert:");
    expect(callBlob).not.toContain("upsert:");
    // only one from() — owned update succeeded
    expect(mock.from).toHaveBeenCalledTimes(1);
  });

  it("conditional legacy update path (key + tenant_id IS NULL)", async () => {
    const mock = makeSupabaseMock([
      { data: null, error: null }, // owned update: 0 rows
      {
        data: { key: dashboardLayoutKey(USER_ID), tenant_id: TENANT_ID },
        error: null,
      }, // legacy adopt+write matched
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    const result = await upsertDashboardLayout({
      userId: USER_ID,
      tenantId: TENANT_ID,
      value: LAYOUT_VALUE,
    });
    expect(result).toEqual({ success: true });

    const callBlob = mock.calls.join("\n");
    expect(callBlob).toContain('is:["tenant_id",null]');
    expect(callBlob).toMatch(/update:\[\{"tenant_id":"tenant-aaa","value":/);
    expect(callBlob).not.toContain("insert:");
    expect(callBlob).not.toContain("upsert:");
    expect(mock.from).toHaveBeenCalledTimes(2);
  });

  it("new insert path when no owned or legacy row", async () => {
    const mock = makeSupabaseMock([
      { data: null, error: null }, // owned update miss
      { data: null, error: null }, // legacy update miss
      { data: null, error: null }, // insert ok
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    const result = await upsertDashboardLayout({
      userId: USER_ID,
      tenantId: TENANT_ID,
      value: LAYOUT_VALUE,
    });
    expect(result).toEqual({ success: true });

    const callBlob = mock.calls.join("\n");
    expect(callBlob).toContain("insert:");
    expect(callBlob).toContain(`"key":"${dashboardLayoutKey(USER_ID)}"`);
    expect(callBlob).toContain(`"tenant_id":"${TENANT_ID}"`);
    expect(callBlob).toContain('"value":');
    expect(callBlob).not.toContain("upsert:");
  });

  it("cross-tenant / unique-conflict race never overwrites", async () => {
    const mock = makeSupabaseMock([
      { data: null, error: null }, // owned miss
      { data: null, error: null }, // legacy miss
      {
        data: null,
        error: { code: "23505", message: "duplicate key value violates unique constraint" },
      },
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    await expect(
      upsertDashboardLayout({
        userId: USER_ID,
        tenantId: TENANT_ID,
        value: LAYOUT_VALUE,
      }),
    ).rejects.toThrow(DASHBOARD_LAYOUT_AUTH_ERROR);

    const callBlob = mock.calls.join("\n");
    expect(callBlob).toContain("insert:");
    expect(callBlob).not.toContain("upsert:");
    // Must not attempt a second overwrite path after conflict
    expect(mock.from).toHaveBeenCalledTimes(3);
  });

  it("throws safe message on write error", async () => {
    const mock = makeSupabaseMock([
      { data: null, error: { message: "connection reset by peer" } },
    ]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    await expect(
      upsertDashboardLayout({
        userId: USER_ID,
        tenantId: TENANT_ID,
        value: LAYOUT_VALUE,
      }),
    ).rejects.toThrow(DASHBOARD_LAYOUT_SAVE_ERROR);
  });

  it("rejects malformed value before any write", async () => {
    const mock = makeSupabaseMock([]);

    vi.mocked(createSupabaseServiceClient).mockReturnValue({
      from: mock.from,
    } as unknown as ReturnType<typeof createSupabaseServiceClient>);

    await expect(
      upsertDashboardLayout({
        userId: USER_ID,
        tenantId: TENANT_ID,
        value: { not: "valid" } as unknown as DashboardLayoutValue,
      }),
    ).rejects.toThrow(DASHBOARD_LAYOUT_SAVE_ERROR);

    expect(mock.from).not.toHaveBeenCalled();
  });
});

describe("dashboard-data source guarantees", () => {
  it("contains no unconditional service-role upsert", () => {
    const src = readFileSync(SOURCE_PATH, "utf8");
    expect(src).not.toMatch(/\.upsert\s*\(/);
    expect(src).not.toMatch(/\bupsert\b\s*\(/);
  });
});

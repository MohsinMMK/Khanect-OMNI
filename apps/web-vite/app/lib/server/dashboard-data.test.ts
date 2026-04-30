import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("../supabase/request.server", () => ({
  createRequestSupabaseServerClient: vi.fn(),
}));

vi.resetModules();

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { fetchDashboardLayout, upsertDashboardLayout } from "./dashboard-data";
import type { DashboardLayoutValue } from "@khanect/data-layer";

type QueryResponse = {
  data?: { key: string; value: unknown } | null;
  error?: { code?: string; message: string } | null;
};

function makeQueryChain(response: QueryResponse, calls: string[]) {
  const chain: Record<string, unknown> = {};
  const methods = ["select", "eq", "single", "upsert", "from"];

  for (const method of methods) {
    chain[method] = vi.fn((...args: unknown[]) => {
      calls.push(`${method}:${JSON.stringify(args)}`);
      return chain;
    });
  }

  // eslint-disable-next-line unicorn/no-thenable
  chain.then = (resolve: (value: QueryResponse) => void) => Promise.resolve(response).then(resolve);
  // eslint-disable-next-line unicorn/no-thenable
  chain.catch = (reject: (reason?: unknown) => void) => Promise.resolve(response).catch(reject);

  return chain;
}

function makeSupabaseMock(responses: QueryResponse[]) {
  const calls: string[] = [];
  const from = vi.fn(() => {
    const response = responses.shift() ?? {};
    return makeQueryChain(response, calls);
  });

  return { from, calls };
}

const USER_ID = "user-123";
const LAYOUT_VALUE: DashboardLayoutValue = {
  version: 1,
  layouts: {
    lg: [{ i: "patient-count", x: 0, y: 0, w: 1, h: 1 }],
  },
  visibleWidgets: ["patient-count"],
};

describe("fetchDashboardLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns the layout value when found", async () => {
    const mock = makeSupabaseMock([
      {
        data: { key: `dashboard-layout:${USER_ID}`, value: LAYOUT_VALUE },
        error: null,
      },
    ]);

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await fetchDashboardLayout({ userId: USER_ID });
    expect(result).toEqual(LAYOUT_VALUE);
  });

  it("returns null when no row exists", async () => {
    const mock = makeSupabaseMock([
      {
        data: null,
        error: { code: "PGRST116", message: "not found" },
      },
    ]);

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await fetchDashboardLayout({ userId: USER_ID });
    expect(result).toBeNull();
  });

  it("throws on unexpected error", async () => {
    const mock = makeSupabaseMock([
      {
        data: null,
        error: { message: "db down" },
      },
    ]);

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    await expect(fetchDashboardLayout({ userId: USER_ID })).rejects.toThrow("db down");
  });
});

describe("upsertDashboardLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("upserts the layout value", async () => {
    const mock = makeSupabaseMock([{ data: null, error: null }]);

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await upsertDashboardLayout({ userId: USER_ID, value: LAYOUT_VALUE });
    expect(result).toEqual({ success: true });
    expect(mock.from).toHaveBeenCalledWith("kv_store_24f09bbb");
  });

  it("throws on error", async () => {
    const mock = makeSupabaseMock([{ data: null, error: { message: "write failed" } }]);

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    await expect(upsertDashboardLayout({ userId: USER_ID, value: LAYOUT_VALUE })).rejects.toThrow(
      "write failed",
    );
  });
});

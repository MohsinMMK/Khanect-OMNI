/* eslint-disable unicorn/no-thenable */

import { beforeEach, describe, expect, it, vi } from "vite-plus/test";

vi.mock("../supabase/request.server", () => ({
  createRequestSupabaseServerClient: vi.fn(),
}));

import { createRequestSupabaseServerClient } from "../supabase/request.server";
import { createStatisticsExport, listStatisticsReportHistory } from "./statistics-export-data";

function makeQueryChain(response: Record<string, unknown>, calls: string[]) {
  const chain: Record<string, unknown> = {};
  const methods = ["select", "insert", "eq", "order", "limit"];

  for (const method of methods) {
    chain[method] = vi.fn((...args: unknown[]) => {
      calls.push(`${method}:${JSON.stringify(args)}`);
      return chain;
    });
  }

  chain.single = vi.fn(() => {
    calls.push("single:[]");
    return Promise.resolve(response);
  });
  chain.then = (resolve: (value: Record<string, unknown>) => void) =>
    Promise.resolve(response).then(resolve);
  chain.catch = (reject: (reason?: unknown) => void) => Promise.resolve(response).catch(reject);
  chain.finally = (onfinally: () => void) => Promise.resolve(response).finally(onfinally);

  return chain;
}

function makeSupabaseMock(responses: Record<string, Array<Record<string, unknown>>>) {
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

describe("statistics export data", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("creates a statistics CSV export record in report_history", async () => {
    const mock = makeSupabaseMock({
      report_history: [
        {
          data: {
            id: "history-1",
            report_type: "statistics",
            format: "csv",
            generated_at: "2026-04-06T09:00:00.000Z",
            generated_by: "user-1",
            file_size: 128,
            period_start: "2026-03-08",
            period_end: "2026-04-06",
          },
          error: null,
        },
      ],
    });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await createStatisticsExport({
      tenantId: "tenant-1",
      userId: "user-1",
      filters: {
        dateRange: "30d",
        persona: "all",
        department: "All departments",
      },
      csv: "header\nrow",
    });

    expect(result.id).toBe("history-1");
    expect(result.fileSize).toBe(128);

    const reportHistoryCalls =
      [...mock.callsByTable.entries()].find(([key]) => key.startsWith("report_history:"))?.[1] ??
      [];
    expect(reportHistoryCalls).toEqual(
      expect.arrayContaining([
        expect.stringContaining("insert:["),
        expect.stringContaining('"tenant_id":"tenant-1"'),
        expect.stringContaining('"report_type":"statistics"'),
        expect.stringContaining('"format":"csv"'),
      ]),
    );
  });

  it("lists recent statistics report history for the current tenant", async () => {
    const mock = makeSupabaseMock({
      report_history: [
        {
          data: [
            {
              id: "history-1",
              report_type: "statistics",
              format: "csv",
              generated_at: "2026-04-06T09:00:00.000Z",
              generated_by: "user-1",
              file_size: 128,
              period_start: "2026-03-08",
              period_end: "2026-04-06",
            },
          ],
          error: null,
        },
      ],
    });

    vi.mocked(createRequestSupabaseServerClient).mockResolvedValue({
      from: mock.from,
    } as unknown as Awaited<ReturnType<typeof createRequestSupabaseServerClient>>);

    const result = await listStatisticsReportHistory({ tenantId: "tenant-1" });

    expect(result).toHaveLength(1);
    expect(result[0]?.reportType).toBe("statistics");
    expect(result[0]?.periodLabel).toBe("2026-03-08 to 2026-04-06");
  });
});
